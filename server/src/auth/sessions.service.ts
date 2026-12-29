import { Injectable } from '@nestjs/common';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { createToken, hashToken } from './tokens.js';

export const SESSION_DAYS = 30;

@Injectable()
export class SessionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Returns the token for the cookie. Only its hash is saved. */
  async create({ id: userId, demoExpiresAt }: User): Promise<string> {
    const token = createToken();
    const expiresAt =
      demoExpiresAt ?? new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

    // Tidy up this user's old sessions here, so no scheduled job is needed.
    await this.prisma.session.deleteMany({ where: { userId, expiresAt: { lte: new Date() } } });
    await this.prisma.session.create({
      data: { userId, tokenHash: hashToken(token), expiresAt },
    });
    return token;
  }

  async findUser(token: string): Promise<User | null> {
    const session = await this.prisma.session.findFirst({
      where: { tokenHash: hashToken(token), expiresAt: { gt: new Date() } },
      include: { user: true },
    });
    return session?.user ?? null;
  }

  async delete(token: string): Promise<void> {
    await this.prisma.session.deleteMany({ where: { tokenHash: hashToken(token) } });
  }
}
