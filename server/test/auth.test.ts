import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { APP_URL, asha, startTestApp } from './test-app.js';

describe('signing in and out', () => {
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

  /** A supertest agent keeps cookies between requests, like a browser. */
  const newBrowser = () => request.agent(app.getHttpServer());

  async function signIn(browser: ReturnType<typeof newBrowser>) {
    const start = await browser.get('/api/auth/google');
    const state = new URL(start.headers.location).searchParams.get('state');
    return browser.get('/api/auth/google/callback').query({ code: 'any-code', state });
  }

  it('refuses a visitor without a session', async () => {
    const response = await newBrowser().get('/api/me');
    expect(response.status).toBe(401);
  });

  it('refuses a made-up session cookie', async () => {
    const response = await newBrowser().get('/api/me').set('Cookie', 'session=made-up');
    expect(response.status).toBe(401);
  });

  it('signs in with Google and shows the profile', async () => {
    const browser = newBrowser();
    const login = await signIn(browser);
    expect(login.headers.location).toBe(APP_URL);

    const me = await browser.get('/api/me');
    expect(me.status).toBe(200);
    expect(me.body).toMatchObject({ name: asha.name, email: asha.email, isDemo: false });
  });

  it('keeps the session cookie away from page scripts and stores only its hash', async () => {
    const login = await signIn(newBrowser());
    const cookies = login.headers['set-cookie'] as unknown as string[];
    const cookie = cookies.find((value) => value.startsWith('session='))!;
    expect(cookie).toContain('HttpOnly');
    expect(cookie).toContain('SameSite=Lax');

    const token = cookie.split(';')[0]!.replace('session=', '');
    const session = await prisma.session.findFirstOrThrow();
    expect(session.tokenHash).not.toBe(token);
  });

  it('uses the same user when somebody signs in twice', async () => {
    await signIn(newBrowser());
    await signIn(newBrowser());
    expect(await prisma.user.count()).toBe(1);
  });

  it('refuses a login that did not start in this browser', async () => {
    const browser = newBrowser();
    await browser.get('/api/auth/google');
    const login = await browser
      .get('/api/auth/google/callback')
      .query({ code: 'any-code', state: 'wrong' });

    expect(login.headers.location).toBe(`${APP_URL}/login?error=google`);
    expect(await prisma.session.count()).toBe(0);
  });

  it('refuses an expired session', async () => {
    const browser = newBrowser();
    await signIn(browser);
    await prisma.session.updateMany({ data: { expiresAt: new Date(Date.now() - 1000) } });

    expect((await browser.get('/api/me')).status).toBe(401);
  });

  it('deletes the session when signing out, so a copied cookie stops working', async () => {
    const browser = newBrowser();
    const login = await signIn(browser);
    const copiedCookie = (login.headers['set-cookie'] as unknown as string[])
      .find((value) => value.startsWith('session='))!
      .split(';')[0]!;

    const logout = await browser.post('/api/auth/logout').set('Origin', APP_URL);
    expect(logout.status).toBe(204);
    expect(await prisma.session.count()).toBe(0);
    expect((await newBrowser().get('/api/me').set('Cookie', copiedCookie)).status).toBe(401);
  });

  it('blocks a change requested by another website', async () => {
    const browser = newBrowser();
    await signIn(browser);

    const logout = await browser.post('/api/auth/logout').set('Origin', 'https://evil.example');
    expect(logout.status).toBe(403);
    expect((await browser.get('/api/me')).status).toBe(200);
  });
});
