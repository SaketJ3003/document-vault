import {
  GoneException,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { hashToken } from '../auth/tokens.js';
import { fullFileName } from '../documents/file-type.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { getLinkStatus, type LinkStatus } from '../share-links/link-status.js';
import { Storage } from '../storage/storage.js';

const WHY_CLOSED: Record<Exclude<LinkStatus, 'ACTIVE'>, string> = {
  EXPIRED: 'This link has expired',
  USED_UP: 'This link has no downloads left',
};

/** What a person who received a link can do. They have no account, only the token. */
@Injectable()
export class PublicLinksService {
  private readonly logger = new Logger(PublicLinksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: Storage,
  ) {}

  async open(token: string, device: string) {
    const link = await this.findOpenLink(token);
    await this.prisma.accessEvent.create({
      data: { shareLinkId: link.id, type: 'OPENED', device },
    });
    return {
      sharedBy: link.document.owner.name,
      fileName: fullFileName(link.document),
      mimeType: link.document.mimeType,
      sizeBytes: link.document.sizeBytes,
      downloadsLeft: link.maxDownloads - link.downloadsUsed,
      maxDownloads: link.maxDownloads,
      createdAt: link.createdAt,
      expiresAt: link.expiresAt,
    };
  }

  async download(token: string, device: string) {
    // This check gives a friendly reason. It is not the one that protects the limit.
    const link = await this.findOpenLink(token);

    // Open the file before counting, so a storage failure does not use up a download.
    const stream = await this.storage.open(link.document.storageKey).catch((error: unknown) => {
      this.logger.error(`Could not read a shared file: ${error}`);
      throw new ServiceUnavailableException('The file cannot be reached right now');
    });
    try {
      if (!(await this.claimDownload(link.id, device))) {
        // Somebody else took the last download, or the link expired, since the check above.
        await this.findOpenLink(token);
        throw new GoneException(WHY_CLOSED.USED_UP);
      }
    } catch (error) {
      stream.destroy();
      throw error;
    }
    return { document: link.document, stream };
  }

  /**
   * The rule that protects the limit. Checking and counting happen in one UPDATE. PostgreSQL locks
   * the row, so when many requests arrive together they go through one at a time, and each one
   * checks the newest number. Returns false when there was nothing left to take.
   */
  private async claimDownload(linkId: string, device: string): Promise<boolean> {
    return this.prisma.$transaction(async (tx) => {
      const claimed = await tx.$executeRaw`
        UPDATE share_links
        SET downloads_used = downloads_used + 1
        WHERE id = ${linkId}::uuid
          AND expires_at > now()
          AND downloads_used < max_downloads`;
      if (claimed === 0) {
        return false;
      }
      await tx.accessEvent.create({ data: { shareLinkId: linkId, type: 'DOWNLOADED', device } });
      return true;
    });
  }

  private async findOpenLink(token: string) {
    const link = await this.prisma.shareLink.findUnique({
      where: { tokenHash: hashToken(token) },
      include: { document: { include: { owner: { select: { name: true } } } } },
    });
    if (!link) {
      throw new NotFoundException('This link does not exist');
    }
    const status = getLinkStatus(link);
    if (status !== 'ACTIVE') {
      throw new GoneException(WHY_CLOSED[status]);
    }
    return link;
  }
}
