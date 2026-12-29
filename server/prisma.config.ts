import { existsSync } from 'node:fs';
import { defineConfig } from 'prisma/config';

if (existsSync('../.env')) {
  process.loadEnvFile('../.env');
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  // Generating the client needs no database, so an empty address is fine there.
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
