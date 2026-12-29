import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { DemoModule } from '../demo/demo.module.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { GoogleService } from './google.service.js';
import { SessionGuard } from './session.guard.js';
import { SessionsService } from './sessions.service.js';

@Module({
  imports: [UsersModule, DemoModule],
  controllers: [AuthController],
  providers: [GoogleService, SessionsService, { provide: APP_GUARD, useClass: SessionGuard }],
})
export class AuthModule {}
