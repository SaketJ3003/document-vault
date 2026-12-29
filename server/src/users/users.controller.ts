import { Controller, Delete, Get, HttpCode, Res } from '@nestjs/common';
import type { Response } from 'express';
import { SESSION_COOKIE, sessionCookie } from '../auth/cookies.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { User } from '../generated/prisma/client.js';
import { UsersService } from './users.service.js';

@Controller('me')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  // Lists each field on purpose, so new database columns are never sent out by accident.
  @Get()
  getMe(@CurrentUser() user: User) {
    return {
      name: user.name,
      email: user.email,
      avatarUrl: user.avatarUrl,
      isDemo: user.isDemo,
      storageUsedBytes: user.storageUsedBytes,
      storageLimitBytes: user.storageLimitBytes,
    };
  }

  @Delete()
  @HttpCode(204)
  async deleteMe(@CurrentUser() user: User, @Res({ passthrough: true }) res: Response) {
    await this.users.delete(user.id);
    res.clearCookie(SESSION_COOKIE, sessionCookie);
  }
}
