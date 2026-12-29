import type { INestApplication } from '@nestjs/common';

// Used by main.ts and by the tests, so both run the app with the same settings.
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
}
