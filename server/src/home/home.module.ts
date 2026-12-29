import { Module } from '@nestjs/common';
import { DocumentsModule } from '../documents/documents.module.js';
import { ShareLinksModule } from '../share-links/share-links.module.js';
import { HomeController } from './home.controller.js';

@Module({ imports: [DocumentsModule, ShareLinksModule], controllers: [HomeController] })
export class HomeModule {}
