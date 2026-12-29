import { Injectable } from '@nestjs/common';
import type { GoogleProfile } from '../auth/google.service.js';
import type { User } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  /** First login creates the user. Later logins refresh the name, email and picture. */
  saveGoogleUser({ googleId, email, name, avatarUrl }: GoogleProfile): Promise<User> {
    const details = { email, name, avatarUrl: avatarUrl ?? null };
    return this.prisma.user.upsert({
      where: { googleId },
      create: { googleId, ...details },
      update: details,
    });
  }
}
