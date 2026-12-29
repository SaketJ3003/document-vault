import { join } from 'node:path';
import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AuthModule } from './auth/auth.module.js';
import { DocumentsModule } from './documents/documents.module.js';
import { HomeModule } from './home/home.module.js';
import { HealthController } from './health/health.controller.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { PublicLinksModule } from './public-links/public-links.module.js';
import { ShareLinksModule } from './share-links/share-links.module.js';
import { StorageModule } from './storage/storage.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    PrismaModule,
    StorageModule,
    AuthModule,
    UsersModule,
    DocumentsModule,
    ShareLinksModule,
    PublicLinksModule,
    HomeModule,
    // Sends the built React app for every address that does not start with /api.
    ServeStaticModule.forRoot({
      rootPath: join(import.meta.dirname, '../../web/dist'),
      exclude: ['/api/{*path}'],
    }),
  ],
  controllers: [HealthController],
})
export class AppModule {}
