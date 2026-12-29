import { stat } from 'node:fs/promises';
import { join } from 'node:path';
import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { createToken, hashToken } from '../auth/tokens.js';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { SAMPLE_DIR } from '../storage/document-files.js';
import { SAMPLE_DOCUMENTS } from './sample-documents.js';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DEMO_LENGTH = 2 * HOUR;
/** Keeps a script that starts endless demos from filling the database. */
const MAX_DEMOS = 200;

@Injectable()
export class DemoService {
  constructor(private readonly prisma: PrismaService) {}

  /** Every visitor gets their own user and their own rows, so visitors cannot affect each other. */
  async createUser(): Promise<User> {
    const now = Date.now();

    // Starting a demo also clears finished ones, so no scheduled job is needed.
    await this.prisma.user.deleteMany({
      where: { isDemo: true, demoExpiresAt: { lte: new Date(now) } },
    });
    if ((await this.prisma.user.count({ where: { isDemo: true } })) >= MAX_DEMOS) {
      throw new ServiceUnavailableException('Many people are trying the demo. Try again later');
    }

    const documents = await Promise.all(
      SAMPLE_DOCUMENTS.map(async ({ file, name, category, mimeType, links }, position) => ({
        name,
        category,
        mimeType,
        storageKey: file,
        isSample: true,
        sizeBytes: (await stat(join(SAMPLE_DIR, file))).size,
        createdAt: new Date(now - (position + 6) * HOUR),
        shareLinks: {
          create: links.map((link) => ({
            tokenHash: hashToken(createToken()),
            maxDownloads: link.maxDownloads,
            downloadsUsed: link.downloadsUsed,
            createdAt: new Date(now - link.createdHoursAgo * HOUR),
            expiresAt: new Date(now + link.endsInHours * HOUR),
            events: {
              create: link.events.map(({ type, device, hoursAgo }) => ({
                type,
                device,
                createdAt: new Date(now - hoursAgo * HOUR),
              })),
            },
          })),
        },
      })),
    );

    return this.prisma.user.create({
      data: {
        name: 'Demo visitor',
        isDemo: true,
        demoExpiresAt: new Date(now + DEMO_LENGTH),
        storageUsedBytes: documents.reduce((total, { sizeBytes }) => total + sizeBytes, 0),
        documents: { create: documents },
      },
    });
  }
}
