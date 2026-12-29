import { existsSync, readdirSync } from 'node:fs';
import type { INestApplication } from '@nestjs/common';
import { config } from '../src/config.js';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { newBrowser, signIn, startTestApp, type Browser } from './test-app.js';

const pdf = Buffer.from('%PDF-1.7 a small pretend document');
const png = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from('pretend picture'),
]);

const storedFiles = () => (existsSync(config.storageDir) ? readdirSync(config.storageDir).length : 0);

describe('documents', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let asha: Browser;
  let ravi: Browser;

  beforeAll(async () => {
    app = await startTestApp();
    prisma = app.get(PrismaService);
  });

  beforeEach(async () => {
    await prisma.user.deleteMany();
    asha = newBrowser(app);
    ravi = newBrowser(app);
    await signIn(asha, 'asha');
    await signIn(ravi, 'ravi');
  });

  afterAll(async () => {
    await app.close();
  });

  const upload = (browser: Browser, name = 'Rent 2026.pdf', content = pdf) =>
    browser.post('/api/documents').attach('file', content, name);

  it('uploads a file and gives back exactly the same bytes', async () => {
    const uploaded = await upload(asha);
    expect(uploaded.status).toBe(201);
    expect(uploaded.body).toMatchObject({ name: 'Rent 2026', category: 'OTHER' });
    expect(uploaded.body.storageKey).toBeUndefined();

    const file = await asha.get(`/api/documents/${uploaded.body.id}/file?download=1`).buffer(true)
      .parse((res, done) => {
        const parts: Buffer[] = [];
        res.on('data', (part: Buffer) => parts.push(part));
        res.on('end', () => done(null, Buffer.concat(parts)));
      });
    expect(file.body.equals(pdf)).toBe(true);
    expect(file.headers['content-type']).toBe('application/pdf');
    expect(file.headers['content-disposition']).toContain('attachment');
    expect(file.headers['content-disposition']).toContain('Rent%202026.pdf');
  });

  it('keeps names in other languages', async () => {
    expect((await upload(asha, 'किराया समझौता.pdf')).body.name).toBe('किराया समझौता');
  });

  it('refuses a program renamed to .pdf and keeps no file', async () => {
    const before = storedFiles();
    const response = await upload(asha, 'marksheet.pdf', Buffer.from('MZ this is really an exe'));
    expect(response.status).toBe(415);
    expect(storedFiles()).toBe(before);
  });

  it('refuses a file over 10 MB', async () => {
    const big = Buffer.concat([pdf, Buffer.alloc(10 * 1024 * 1024)]);
    expect((await upload(asha, 'big.pdf', big)).status).toBe(413);
  });

  it('refuses uploads from the demo account', async () => {
    await prisma.user.updateMany({ data: { isDemo: true } });
    expect((await upload(asha)).status).toBe(403);
  });

  it('needs a session for every document address', async () => {
    const { body } = await upload(asha);
    const visitor = newBrowser(app);
    const responses = [
      await visitor.get('/api/documents'),
      await visitor.get(`/api/documents/${body.id}`),
      await visitor.get(`/api/documents/${body.id}/file`),
      await visitor.patch(`/api/documents/${body.id}`).send({ name: 'Mine' }),
      await visitor.delete(`/api/documents/${body.id}`),
      await visitor.post('/api/documents'),
    ];
    expect(responses.map((response) => response.status)).toEqual([401, 401, 401, 401, 401, 401]);
  });

  it("hides one person's document from everyone else", async () => {
    const { body } = await upload(asha);
    const responses = [
      await ravi.get(`/api/documents/${body.id}`),
      await ravi.get(`/api/documents/${body.id}/file`),
      await ravi.patch(`/api/documents/${body.id}`).send({ name: 'Mine now' }),
      await ravi.delete(`/api/documents/${body.id}`),
    ];
    expect(responses.map((response) => response.status)).toEqual([404, 404, 404, 404]);
    expect((await ravi.get('/api/documents')).body.total).toBe(0);

    // Nothing changed for the owner.
    expect((await asha.get(`/api/documents/${body.id}`)).body.name).toBe('Rent 2026');
    expect((await asha.get(`/api/documents/${body.id}/file`)).status).toBe(200);
  });

  it('never passes the storage limit when uploads arrive together', async () => {
    const roomForTwo = pdf.length * 2 + 5;
    await prisma.user.updateMany({ data: { storageLimitBytes: roomForTwo } });
    const before = storedFiles();

    const responses = await Promise.all(Array.from({ length: 10 }, () => upload(asha)));

    const statuses = responses.map((response) => response.status);
    expect(statuses.filter((status) => status === 201)).toHaveLength(2);
    expect(statuses.filter((status) => status === 409)).toHaveLength(8);
    expect((await asha.get('/api/me')).body.storageUsedBytes).toBe(pdf.length * 2);
    expect(storedFiles()).toBe(before + 2); // refused uploads leave nothing behind
  });

  it('searches and filters', async () => {
    await upload(asha, 'Electricity Bill.pdf');
    const photo = await upload(asha, 'Marksheet.png', png);
    await asha.patch(`/api/documents/${photo.body.id}`).send({ category: 'MARKSHEET' });

    const names = async (query: string) =>
      (await asha.get(`/api/documents?${query}`)).body.items.map((item: { name: string }) => item.name);
    expect(await names('')).toEqual(['Marksheet', 'Electricity Bill']);
    expect(await names('search=electricity')).toEqual(['Electricity Bill']);
    expect(await names('category=MARKSHEET')).toEqual(['Marksheet']);
    expect(await names('type=pdf')).toEqual(['Electricity Bill']);
    expect((await asha.get('/api/documents?category=WRONG')).status).toBe(400);
  });

  it('renames, but not to an empty name, and ignores fields that may not change', async () => {
    const { body } = await upload(asha);
    const path = `/api/documents/${body.id}`;
    const renamed = await asha.patch(path).send({ name: '  Flat 12 rent  ', sizeBytes: 1 });
    expect(renamed.body).toMatchObject({ name: 'Flat 12 rent', sizeBytes: pdf.length });
    expect((await asha.patch(path).send({ name: '   ' })).status).toBe(400);
  });

  it('deletes the file and gives the storage back once, even on a double click', async () => {
    const before = storedFiles();
    await upload(asha);
    const { body } = await upload(asha);

    await Promise.all([
      asha.delete(`/api/documents/${body.id}`),
      asha.delete(`/api/documents/${body.id}`),
    ]);

    expect((await asha.get(`/api/documents/${body.id}`)).status).toBe(404);
    expect((await asha.get('/api/me')).body.storageUsedBytes).toBe(pdf.length);
    expect(storedFiles()).toBe(before + 1);
  });
});
