import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { HealthController } from './health/health.controller.js';

@Module({
  imports: [
    // Sends the built React app for every address that does not start with /api.
    ServeStaticModule.forRoot({
      rootPath: join(import.meta.dirname, '../../web/dist'),
      exclude: ['/api/{*path}'],
    }),
  ],
  controllers: [HealthController],
})
export class AppModule {}
