import { Module } from '@nestjs/common';
import { PublicLinksController } from './public-links.controller.js';
import { PublicLinksService } from './public-links.service.js';

@Module({ controllers: [PublicLinksController], providers: [PublicLinksService] })
export class PublicLinksModule {}
