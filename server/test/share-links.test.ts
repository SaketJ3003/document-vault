import type { AddressInfo } from 'node:net';
import type { INestApplication } from '@nestjs/common';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { Storage } from '../src/storage/storage.js';
import { APP_URL, newBrowser, signIn, startTestApp, type Browser } from './test-app.js';

const pdf = Buffer.from('%PDF-1.7 a small pretend document');

describe('share links', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let owner: Browser;
  let documentId: string;

  beforeAll(async () => {
    app = await startTestApp();
    prisma = app.get(PrismaService);
    await app.listen(0); // a real port, so many requests can arrive at the same time
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
    owner = newBrowser(app);
    await signIn(owner);
    const uploaded = await owner.post('/api/documents').attach('file', pdf, 'Rent.pdf');
    documentId = uploaded.body.id;
  });

  afterAll(async () => {
    await app.close();
  });

  const createLink = (options = {}) =>
    owner
      .post(`/api/documents/${documentId}/links`)
      .send({ expiresInHours: 24, maxDownloads: 1, ...options });

  async function createToken(options = {}): Promise<string> {
    const { body } = await createLink(options);
    return body.url.replace(`${APP_URL}/s/`, '');
  }

  const visitor = () => newBrowser(app);
  const open = (token: string) => visitor().post(`/api/public/links/${token}/open`);
  const download = (token: string) => visitor().post(`/api/public/links/${token}/download`);

  it('gives the file to one person when 50 click at the same moment', async () => {
    const token = await createToken({ maxDownloads: 1 });
    const { port } = app.getHttpServer().address() as AddressInfo;

    const statuses = await Promise.all(
      Array.from({ length: 50 }, async () => {
        const response = await fetch(`http://localhost:${port}/api/public/links/${token}/download`, {
          method: 'POST',
          headers: { Origin: APP_URL },
        });
        await response.arrayBuffer();
        return response.status;
      }),
    );

    expect(statuses.filter((status) => status === 200)).toHaveLength(1);
    expect(statuses.filter((status) => status === 410)).toHaveLength(49);
    expect((await prisma.shareLink.findFirstOrThrow()).downloadsUsed).toBe(1);
    expect(await prisma.accessEvent.count({ where: { type: 'DOWNLOADED' } })).toBe(1);
  });

  it('lets a receiver without an account open and download', async () => {
    const token = await createToken({ maxDownloads: 2 });

    const opened = await open(token);
    expect(opened.status).toBe(200);
    expect(opened.body).toMatchObject({ sharedBy: 'Asha', fileName: 'Rent.pdf', downloadsLeft: 2 });

    const file = await download(token);
    expect(file.status).toBe(200);
    expect(file.headers['content-disposition']).toContain('Rent.pdf');
    expect(Buffer.from(file.body).equals(pdf)).toBe(true);
  });

  it('does not count opening the page as a download', async () => {
    const token = await createToken();
    await open(token);
    await open(token);
    expect((await download(token)).status).toBe(200);
    expect((await download(token)).status).toBe(410);
  });

  it('stops working the moment it expires', async () => {
    const token = await createToken();
    await prisma.shareLink.updateMany({ data: { expiresAt: new Date(Date.now() - 1) } });

    const responses = [await open(token), await download(token)];
    expect(responses.map((response) => response.status)).toEqual([410, 410]);
    expect(responses[0]!.body.message).toBe('This link has expired');
  });

  it('does not use up a download when the file cannot be read', async () => {
    const token = await createToken();
    const storage = app.get(Storage);
    const openFile = storage.open.bind(storage);
    storage.open = () => Promise.reject(new Error('storage is down'));
    const failed = await download(token);
    storage.open = openFile;

    expect(failed.status).toBe(503);
    expect((await download(token)).status).toBe(200);
  });

  it('stores only a hash of the token', async () => {
    const token = await createToken();
    const link = await prisma.shareLink.findFirstOrThrow();
    expect(link.tokenHash).not.toContain(token);
    expect(JSON.stringify((await owner.get('/api/links')).body)).not.toContain(link.tokenHash);
  });

  it('answers 404 for a made-up token', async () => {
    expect((await open('made-up')).status).toBe(404);
    expect((await download('made-up')).status).toBe(404);
  });

  it("does not let anyone share or list another person's document", async () => {
    await createLink();
    const other = newBrowser(app);
    await signIn(other, 'ravi');

    const response = await other
      .post(`/api/documents/${documentId}/links`)
      .send({ expiresInHours: 24, maxDownloads: 1 });
    expect(response.status).toBe(404);
    expect((await other.get('/api/links')).body).toEqual([]);
    expect((await other.get(`/api/links?documentId=${documentId}`)).body).toEqual([]);
    expect((await visitor().get('/api/links')).status).toBe(401);
  });

  it('lists links with their status', async () => {
    const token = await createToken();
    await createLink();
    await download(token);
    const statuses = (await owner.get('/api/links')).body.map((link: { status: string }) => link.status);
    expect(statuses).toEqual(['ACTIVE', 'USED_UP']);
  });

  it('refuses limits outside the allowed range', async () => {
    for (const options of [{ maxDownloads: 0 }, { maxDownloads: 101 }, { expiresInHours: 9999 }]) {
      expect((await createLink(options)).status).toBe(400);
    }
  });

  it('removes the links when the document is deleted', async () => {
    const token = await createToken();
    await owner.delete(`/api/documents/${documentId}`);
    expect((await download(token)).status).toBe(404);
  });
});
