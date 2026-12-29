import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { SignedInRequest } from './current-user.decorator.js';
import { SESSION_COOKIE } from './cookies.js';
import { IS_PUBLIC } from './public.decorator.js';
import { SessionsService } from './sessions.service.js';

/** Runs before every endpoint. Forgetting to protect one is impossible: it is closed unless @Public. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly sessions: SessionsService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<SignedInRequest>();
    const token: unknown = request.cookies[SESSION_COOKIE];
    const user = typeof token === 'string' ? await this.sessions.findUser(token) : null;
    if (!user) {
      throw new UnauthorizedException('Please sign in');
    }
    request.user = user;
    return true;
  }
}
