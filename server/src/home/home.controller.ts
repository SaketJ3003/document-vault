import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { DocumentsService } from '../documents/documents.service.js';
import type { User } from '../generated/prisma/client.js';
import { ShareLinksService } from '../share-links/share-links.service.js';

@Controller('home')
export class HomeController {
  constructor(
    private readonly documents: DocumentsService,
    private readonly shareLinks: ShareLinksService,
  ) {}

  /** Everything the Home page shows, in one request. */
  @Get()
  async home(@CurrentUser() user: User) {
    const [recentDocuments, activeLinks, activity] = await Promise.all([
      this.documents.listRecent(user.id),
      this.shareLinks.listActive(user.id),
      this.shareLinks.recentActivity(user.id),
    ]);
    return { recentDocuments, activeLinks, activity };
  }
}
