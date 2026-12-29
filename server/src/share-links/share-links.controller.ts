import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { User } from '../generated/prisma/client.js';
import { CreateShareLinkDto, ListShareLinksDto } from './share-links.dto.js';
import { ShareLinksService } from './share-links.service.js';

@Controller()
export class ShareLinksController {
  constructor(private readonly shareLinks: ShareLinksService) {}

  @Post('documents/:id/links')
  create(
    @CurrentUser() user: User,
    @Param('id', ParseUUIDPipe) documentId: string,
    @Body() options: CreateShareLinkDto,
  ) {
    return this.shareLinks.create(user.id, documentId, options);
  }

  @Get('links')
  list(@CurrentUser() user: User, @Query() { documentId }: ListShareLinksDto) {
    return this.shareLinks.list(user.id, documentId);
  }

  @Get('links/:id/events')
  history(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.shareLinks.history(user.id, id);
  }

  @Post('links/:id/cancel')
  @HttpCode(204)
  cancel(@CurrentUser() user: User, @Param('id', ParseUUIDPipe) id: string) {
    return this.shareLinks.cancel(user.id, id);
  }
}
