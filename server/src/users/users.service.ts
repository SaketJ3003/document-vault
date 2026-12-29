import { Injectable } from '@nestjs/common';
import type { GoogleProfile } from '../auth/google.service.js';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { DocumentFiles } from '../storage/document-files.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly files: DocumentFiles,
  ) {}

  /** First login creates the user. Later logins refresh the name, email and picture. */
  saveGoogleUser({ googleId, email, name, avatarUrl }: GoogleProfile): Promise<User> {
    const details = { email, name, avatarUrl: avatarUrl ?? null };
    return this.prisma.user.upsert({
      where: { googleId },
      create: { googleId, ...details },
      update: details,
    });
  }

  /** Removes the files first, then the user. The database removes documents, links and sessions. */
  async delete(id: string): Promise<void> {
    await this.prisma.$transaction(
      async (tx) => {
        // Locks the user, so an upload that is still running cannot add a file that we would miss.
        await tx.$queryRaw`SELECT id FROM users WHERE id = ${id}::uuid FOR UPDATE`;
        const documents = await tx.document.findMany({ where: { ownerId: id } });
        for (const document of documents) {
          await this.files.delete(document);
        }
        await tx.user.deleteMany({ where: { id } });
      },
      { timeout: 60_000 },
    );
  }
}
