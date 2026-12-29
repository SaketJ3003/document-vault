import { ValidationPipe, type INestApplication } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { checkOrigin } from './auth/check-origin.js';
import { config } from './config.js';

// Used by main.ts and by the tests, so both run the app with the same settings.
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          // Google profile pictures come from this address.
          'img-src': ["'self'", 'data:', 'https://lh3.googleusercontent.com'],
          // Forces https, which a laptop running on http://localhost does not have.
          'upgrade-insecure-requests': config.isProduction ? [] : null,
        },
      },
    }),
  );
  app.use(cookieParser());
  app.use(checkOrigin);
  // Checks every request against its DTO class and drops fields the class does not list.
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
}
