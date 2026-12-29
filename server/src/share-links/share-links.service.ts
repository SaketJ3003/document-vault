import { Injectable, NotFoundException } from '@nestjs/common';
import { createToken, hashToken } from '../auth/tokens.js';
import { config } from '../config.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword } from './link-password.js';
import { getLinkStatus } from './link-status.js';
import type { CreateShareLinkDto } from './share-links.dto.js';

const HISTORY_LENGTH = 100;

const COLUMNS = {
  id: true,
  expiresAt: true,
  maxDownloads: true,
  downloadsUsed: true,
  createdAt: true,
  cancelledAt: true,
  passwordHash: true,
  document: { select: { id: true, name: true } },
} satisfies Prisma.ShareLinkSelect;

type LinkRow = Prisma.ShareLinkGetPayload<{ select: typeof COLUMNS }>;

/** What the owner of a document can do with its links. */
@Injectable()
export class ShareLinksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerId: string, documentId: string, options: CreateShareLinkDto) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId, ownerId },
      select: { owner: { select: { demoExpiresAt: true } } },
    });
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    let expiresAt = new Date(Date.now() + options.expiresInHours * 60 * 60 * 1000);
    const { demoExpiresAt } = document.owner;
    if (demoExpiresAt && demoExpiresAt < expiresAt) {
      expiresAt = demoExpiresAt; // a demo link ends together with its demo
    }

    const token = createToken();
    const link = await this.prisma.shareLink.create({
      data: {
        documentId,
        tokenHash: hashToken(token),
        expiresAt,
        maxDownloads: options.maxDownloads,
        passwordHash: options.password ? await hashPassword(options.password) : null,
      },
      select: COLUMNS,
    });
    // The only time the full address exists outside the owner's hands. We keep just the hash.
    return { url: `${config.appUrl}/s/${token}`, link: forOwner(link) };
  }

  async list(ownerId: string, documentId?: string) {
    const links = await this.prisma.shareLink.findMany({
      where: { documentId, document: { ownerId } },
      select: COLUMNS,
      orderBy: { createdAt: 'desc' },
    });
    return links.map(forOwner);
  }

  /** Links that still work, the one that ends first at the top. */
  async listActive(ownerId: string) {
    const links = await this.prisma.shareLink.findMany({
      where: {
        document: { ownerId },
        cancelledAt: null,
        expiresAt: { gt: new Date() },
        downloadsUsed: { lt: this.prisma.shareLink.fields.maxDownloads },
      },
      select: COLUMNS,
      orderBy: { expiresAt: 'asc' },
    });
    return links.map(forOwner);
  }

  /** The latest events on any of the owner's links. */
  recentActivity(ownerId: string) {
    return this.prisma.accessEvent.findMany({
      where: { shareLink: { document: { ownerId } } },
      select: {
        id: true,
        type: true,
        device: true,
        createdAt: true,
        shareLink: { select: { document: { select: { id: true, name: true } } } },
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: 5,
    });
  }

  /** The newest events first. */
  async history(ownerId: string, id: string) {
    await this.checkOwner(ownerId, id);
    return this.prisma.accessEvent.findMany({
      where: { shareLinkId: id },
      select: { id: true, type: true, device: true, createdAt: true },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
      take: HISTORY_LENGTH,
    });
  }

  /** Cancelling twice is fine: the first time is kept. */
  async cancel(ownerId: string, id: string): Promise<void> {
    await this.checkOwner(ownerId, id);
    await this.prisma.shareLink.updateMany({
      where: { id, cancelledAt: null, document: { ownerId } },
      data: { cancelledAt: new Date() },
    });
  }

  private async checkOwner(ownerId: string, id: string): Promise<void> {
    const count = await this.prisma.shareLink.count({ where: { id, document: { ownerId } } });
    if (count === 0) {
      throw new NotFoundException('Link not found');
    }
  }
}

/** Adds the status, and replaces the password hash with a plain yes or no. */
function forOwner({ passwordHash, ...link }: LinkRow) {
  return { ...link, hasPassword: passwordHash !== null, status: getLinkStatus(link) };
}
