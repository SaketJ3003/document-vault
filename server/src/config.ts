import { existsSync } from 'node:fs';
import { join } from 'node:path';

// Values that are already set (for example by the host or the tests) win over .env.
const envFile = join(import.meta.dirname, '../../.env');
if (existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is missing. Add it to .env (see .env.example).`);
  }
  return value;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  isProduction: process.env.NODE_ENV === 'production',
  databaseUrl: required('DATABASE_URL'),
  appUrl: new URL(required('APP_URL')).origin,
  // Uploaded files on a laptop. This folder is in .gitignore.
  storageDir: process.env.STORAGE_DIR ?? join(import.meta.dirname, '../../storage-local'),
  // Optional, so the app can run before Google sign-in is set up.
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  googleClientSecret: process.env.GOOGLE_CLIENT_SECRET,
};
