import {
  GoneException,
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  NotFoundException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { hashToken } from '../auth/tokens.js';
import { fullFileName } from '../documents/file-type.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { LOCK_MINUTES, MAX_ATTEMPTS, isCorrectPassword } from '../share-links/link-password.js';
import { getLinkStatus, type LinkStatus } from '../share-links/link-status.js';
import { DocumentFiles } from '../storage/document-files.js';

const WHY_CLOSED: Record<Exclude<LinkStatus, 'ACTIVE'>, string> = {
  CANCELLED: 'The sender cancelled this link',
  EXPIRED: 'This link has expired',
  USED_UP: 'This link has no downloads left',
};

/** What a person who received a link can do. They have no account, only the token. */
@Injectable()
export class PublicLinksService {
  private readonly logger = new Logger(PublicLinksService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly files: DocumentFiles,
  ) {}

  async open(token: string, device: string) {
    const link = await this.findOpenLink(token);
    await this.prisma.accessEvent.create({
      data: { shareLinkId: link.id, type: 'OPENED', device },
    });
    return {
      sharedBy: link.document.owner.name,
      // With a password, even the name of the file stays hidden until the password is right.
      file: link.passwordHash
        ? null
        : {
            name: fullFileName(link.document),
            mimeType: link.document.mimeType,
            sizeBytes: link.document.sizeBytes,
          },
      downloadsLeft: link.maxDownloads - link.downloadsUsed,
      maxDownloads: link.maxDownloads,
      createdAt: link.createdAt,
      expiresAt: link.expiresAt,
    };
  }

  async download(token: string, device: string, password?: string) {
    // This check gives a friendly reason. It is not the one that protects the limit.
    const link = await this.findOpenLink(token);

    if (link.passwordHash) {
      await this.checkPassword(link.id, link.passwordHash, device, password);
    }

    // Open the file before counting, so a storage failure does not use up a download.
    const stream = await this.files.open(link.document).catch((error: unknown) => {
      this.logger.error(`Could not read a shared file: ${error}`);
      throw new ServiceUnavailableException('The file cannot be reached right now');
    });
    try {
      if (!(await this.claimDownload(link.id, device))) {
        // Since the check above, somebody took the last download or the link ended.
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
   * Counts the attempt first and checks the password second. The other way round, someone could send
   * 100 guesses at the same moment and have all of them checked before the lock starts.
   */
  private async checkPassword(linkId: string, hash: string, device: string, password?: string) {
    if (!password) {
      throw new UnauthorizedException('This link needs a password');
    }

    // Only a link that is not locked is updated. A lock that has ended starts a new count.
    const [attempt] = await this.prisma.$queryRaw<{ count: number }[]>`
      UPDATE share_links
      SET failed_attempts = CASE WHEN locked_until IS NULL THEN failed_attempts + 1 ELSE 1 END,
          locked_until = CASE
            WHEN locked_until IS NULL AND failed_attempts + 1 >= ${MAX_ATTEMPTS}::int
            THEN now() + make_interval(mins => ${LOCK_MINUTES}::int)
          END
      WHERE id = ${linkId}::uuid AND (locked_until IS NULL OR locked_until <= now())
      RETURNING failed_attempts AS count`;
    if (!attempt) {
      throw new HttpException(
        'Too many wrong passwords. This link is locked for a while. Try again later',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }

    if (await isCorrectPassword(hash, password)) {
      await this.prisma.shareLink.update({
        where: { id: linkId },
        data: { failedAttempts: 0, lockedUntil: null },
      });
      return;
    }

    await this.prisma.accessEvent.create({
      data: { shareLinkId: linkId, type: 'WRONG_PASSWORD', device },
    });
    const attemptsLeft = MAX_ATTEMPTS - attempt.count;
    throw new UnauthorizedException(
      attemptsLeft > 0
        ? `Wrong password. Attempts left: ${attemptsLeft}`
        : `Wrong password. This link is now locked for ${LOCK_MINUTES} minutes`,
    );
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
          AND cancelled_at IS NULL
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
