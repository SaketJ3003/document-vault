import { existsSync, readdirSync } from 'node:fs';
import type { INestApplication } from '@nestjs/common';
import { config } from '../src/config.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { SAMPLE_DIR } from '../src/storage/document-files.js';
import { newBrowser, signIn, startTestApp, type Browser } from './test-app.js';

const pdf = Buffer.from('%PDF-1.7 a small pretend document');
const storedFiles = () => (existsSync(config.storageDir) ? readdirSync(config.storageDir).length : 0);

describe('demo and account', () => {
  let app: INestApplication;
  let prisma: PrismaService;

  beforeAll(async () => {
    app = await startTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  async function startDemo(): Promise<Browser> {
    const browser = newBrowser(app);
    expect((await browser.post('/api/auth/demo')).status).toBe(204);
    return browser;
  }

  const documentsOf = async (browser: Browser) => (await browser.get('/api/documents')).body.items;

  it('gives a visitor sample documents that open', async () => {
    const visitor = await startDemo();
    expect((await visitor.get('/api/me')).body.isDemo).toBe(true);

    const documents = await documentsOf(visitor);
    expect(documents).toHaveLength(4);
    for (const { id, sizeBytes } of documents) {
      const file = await visitor.get(`/api/documents/${id}/file`);
      expect(file.status).toBe(200);
      expect(Number(file.headers['content-length'])).toBe(sizeBytes);
    }
  });

  it('keeps demo visitors apart', async () => {
    const first = await startDemo();
    const second = await startDemo();
    const [document] = await documentsOf(first);

    expect((await second.get(`/api/documents/${document.id}`)).status).toBe(404);
    expect((await first.delete(`/api/documents/${document.id}`)).status).toBe(204);

    expect(await documentsOf(first)).toHaveLength(3);
    expect(await documentsOf(second)).toHaveLength(4);
    expect(readdirSync(SAMPLE_DIR)).toHaveLength(4); // the shared sample files are untouched
  });

  it('does not let a demo visitor upload', async () => {
    const visitor = await startDemo();
    const upload = await visitor.post('/api/documents').attach('file', pdf, 'mine.pdf');
    expect(upload.status).toBe(403);
  });

  it('lets a demo visitor share, but the link ends with the demo', async () => {
    const visitor = await startDemo();
    const [document] = await documentsOf(visitor);
    const created = await visitor
      .post(`/api/documents/${document.id}/links`)
      .send({ expiresInHours: 720, maxDownloads: 1 });

    const user = await prisma.user.findFirstOrThrow();
    expect(created.body.link.expiresAt).toBe(user.demoExpiresAt!.toISOString());
    const token = created.body.url.split('/s/')[1];
    expect((await newBrowser(app).post(`/api/public/links/${token}/download`)).status).toBe(200);
  });

  it('removes finished demos, and only those, when a new one starts', async () => {
    const finished = await startDemo();
    const past = new Date(Date.now() - 1000);
    await prisma.user.updateMany({ data: { demoExpiresAt: past } });
    await prisma.session.updateMany({ data: { expiresAt: past } });
    const person = newBrowser(app);
    await signIn(person);

    await startDemo();

    expect((await finished.get('/api/me')).status).toBe(401);
    expect(await prisma.user.count({ where: { isDemo: true } })).toBe(1);
    expect((await person.get('/api/me')).status).toBe(200);
  });

  it('shows only working links and own activity on Home', async () => {
    const visitor = await startDemo();
    const { body } = await visitor.get('/api/home');
    expect(body.recentDocuments).toHaveLength(3);
    expect(body.activeLinks.map((link: { status: string }) => link.status)).toEqual([
      'ACTIVE',
      'ACTIVE',
    ]);
    expect(body.activity[0]).toMatchObject({ type: 'DOWNLOADED', device: 'Safari on iPhone' });

    const person = newBrowser(app);
    await signIn(person);
    expect((await person.get('/api/home')).body).toEqual({
      recentDocuments: [],
      activeLinks: [],
      activity: [],
    });
  });

  it('deletes an account with its files, links and sessions, and nobody else', async () => {
    const before = storedFiles();
    const asha = newBrowser(app);
    const ravi = newBrowser(app);
    await signIn(asha, 'asha');
    await signIn(ravi, 'ravi');
    const { body: document } = await asha.post('/api/documents').attach('file', pdf, 'a.pdf');
    await ravi.post('/api/documents').attach('file', pdf, 'r.pdf');
    await asha.post(`/api/documents/${document.id}/links`).send({ expiresInHours: 1, maxDownloads: 1 });

    expect((await asha.delete('/api/me')).status).toBe(204);

    expect((await asha.get('/api/me')).status).toBe(401);
    expect(await prisma.user.findMany({ select: { name: true } })).toEqual([{ name: 'Ravi' }]);
    expect(await prisma.shareLink.count()).toBe(0);
    expect(await prisma.session.count()).toBe(1);
    expect(storedFiles()).toBe(before + 1);
  });
});
