import { execSync } from 'node:child_process';
import { existsSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/** Points the tests at their own database and brings its tables up to date. */
export default function globalSetup() {
  if (existsSync('../.env')) {
    process.loadEnvFile('../.env');
  }
  const url = process.env.TEST_DATABASE_URL;
  // The tests erase tables, so refuse any database that is not clearly for testing.
  if (!url || !new URL(url).pathname.endsWith('_test')) {
    throw new Error('TEST_DATABASE_URL must be set and its database name must end in _test');
  }
  process.env.DATABASE_URL = url;
  process.env.STORAGE_DIR = mkdtempSync(join(tmpdir(), 'vault-test-'));
  process.env.APP_URL = 'http://localhost:5173';
  execSync('npx prisma migrate deploy', { stdio: 'pipe' });
}
