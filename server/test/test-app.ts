import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module.js';
import { GoogleService, type GoogleProfile } from '../src/auth/google.service.js';
import { configureApp } from '../src/configure-app.js';

export const APP_URL = 'http://localhost:5173';

export const asha: GoogleProfile = {
  googleId: 'google-asha',
  email: 'asha@example.com',
  name: 'Asha',
};

export const ravi: GoogleProfile = {
  googleId: 'google-ravi',
  email: 'ravi@example.com',
  name: 'Ravi',
};

/** Stands in for Google, the only part the tests do not run for real. */
export const fakeGoogle = {
  getLoginUrl: (state: string) => `https://google.test/login?state=${state}`,
  getProfile: async (code: string): Promise<GoogleProfile> => (code === 'ravi' ? ravi : asha),
};

/** A supertest agent keeps cookies between requests, like a browser. */
export function newBrowser(app: INestApplication) {
  return request.agent(app.getHttpServer()).set('Origin', APP_URL);
}

export type Browser = ReturnType<typeof newBrowser>;

export async function signIn(browser: Browser, code: 'asha' | 'ravi' = 'asha') {
  const start = await browser.get('/api/auth/google');
  const state = new URL(start.headers.location).searchParams.get('state');
  return browser.get('/api/auth/google/callback').query({ code, state });
}

export async function startTestApp(): Promise<INestApplication> {
  const module = await Test.createTestingModule({ imports: [AppModule] })
    .overrideProvider(GoogleService)
    .useValue(fakeGoogle)
    .compile();
  const app = module.createNestApplication();
  configureApp(app);
  await app.init();
  return app;
}
