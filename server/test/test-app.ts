import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { AppModule } from '../src/app.module.js';
import { GoogleService, type GoogleProfile } from '../src/auth/google.service.js';
import { configureApp } from '../src/configure-app.js';

export const APP_URL = 'http://localhost:5173';

export const asha: GoogleProfile = {
  googleId: 'google-asha',
  email: 'asha@example.com',
  name: 'Asha',
};

/** Stands in for Google, the only part the tests do not run for real. */
export const fakeGoogle = {
  getLoginUrl: (state: string) => `https://google.test/login?state=${state}`,
  getProfile: async (): Promise<GoogleProfile> => asha,
};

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
