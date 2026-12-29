import { ForbiddenException, Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import type { SignedInRequest } from './current-user.decorator.js';

/** Runs before the file is read, so a demo visitor cannot even send one. */
@Injectable()
export class NotDemoGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    if (context.switchToHttp().getRequest<SignedInRequest>().user.isDemo) {
      throw new ForbiddenException('The demo account cannot upload files');
    }
    return true;
  }
}
