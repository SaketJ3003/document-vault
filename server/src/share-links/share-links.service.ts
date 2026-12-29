import { Injectable, NotFoundException } from '@nestjs/common';
import { createToken, hashToken } from '../auth/tokens.js';
import { config } from '../config.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { getLinkStatus } from './link-status.js';
import type { CreateShareLinkDto } from './share-links.dto.js';

const VISIBLE = {
  id: true,
  expiresAt: true,
  maxDownloads: true,
  downloadsUsed: true,
  createdAt: true,
  document: { select: { id: true, name: true } },
} satisfies Prisma.ShareLinkSelect;

type VisibleLink = Prisma.ShareLinkGetPayload<{ select: typeof VISIBLE }>;

/** What the owner of a document can do with its links. */
@Injectable()
export class ShareLinksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(ownerId: string, documentId: string, options: CreateShareLinkDto) {
    const document = await this.prisma.document.findFirst({
      where: { id: documentId, ownerId },
      select: { id: true },
    });
    if (!document) {
      throw new NotFoundException('Document not found');
    }

    const token = createToken();
    const link = await this.prisma.shareLink.create({
      data: {
        documentId,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + options.expiresInHours * 60 * 60 * 1000),
        maxDownloads: options.maxDownloads,
      },
      select: VISIBLE,
    });
    // The only time the full address exists outside the owner's hands. We keep just the hash.
    return { url: `${config.appUrl}/s/${token}`, link: withStatus(link) };
  }

  async list(ownerId: string, documentId?: string) {
    const links = await this.prisma.shareLink.findMany({
      where: { documentId, document: { ownerId } },
      select: VISIBLE,
      orderBy: { createdAt: 'desc' },
    });
    return links.map(withStatus);
  }
}

function withStatus(link: VisibleLink) {
  return { ...link, status: getLinkStatus(link) };
}
