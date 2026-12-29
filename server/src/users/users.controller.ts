import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { User } from '../generated/prisma/client.js';

@Controller('me')
export class UsersController {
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
}
