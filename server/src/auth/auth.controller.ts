import { Controller, Get, HttpCode, Logger, Post, Query, Req, Res } from '@nestjs/common';
import type { Request, Response } from 'express';
import { config } from '../config.js';
import { DemoService } from '../demo/demo.service.js';
import type { User } from '../generated/prisma/client.js';
import { UsersService } from '../users/users.service.js';
import { LOGIN_COOKIE, SESSION_COOKIE, loginCookie, sessionCookie } from './cookies.js';
import { GoogleService } from './google.service.js';
import { Public } from './public.decorator.js';
import { SESSION_DAYS, SessionsService } from './sessions.service.js';
import { createCodeChallenge, createToken } from './tokens.js';

@Controller('auth')
export class AuthController {
  private readonly logger = new Logger(AuthController.name);

  constructor(
    private readonly google: GoogleService,
    private readonly users: UsersService,
    private readonly sessions: SessionsService,
    private readonly demo: DemoService,
  ) {}

  @Public()
  @Get('google')
  startGoogleLogin(@Res() res: Response) {
    // state proves the answer belongs to a login that began in this browser.
    // The verifier proves that whoever uses Google's code is the one who asked for it (PKCE).
    const state = createToken();
    const verifier = createToken();
    try {
      const url = this.google.getLoginUrl(state, createCodeChallenge(verifier));
      res.cookie(LOGIN_COOKIE, `${state}.${verifier}`, { ...loginCookie, maxAge: 10 * 60 * 1000 });
      res.redirect(url);
    } catch (error) {
      this.failLogin(res, error);
    }
  }

  @Public()
  @Get('google/callback')
  async finishGoogleLogin(
    @Query('code') code: unknown,
    @Query('state') state: unknown,
    @Req() req: Request,
    @Res() res: Response,
  ) {
    const [savedState, verifier] = String(req.cookies[LOGIN_COOKIE] ?? '').split('.');
    res.clearCookie(LOGIN_COOKIE, loginCookie);

    if (typeof code !== 'string' || !savedState || !verifier || state !== savedState) {
      res.redirect(`${config.appUrl}/login?error=google`);
      return;
    }

    try {
      const profile = await this.google.getProfile(code, verifier);
      const user = await this.users.saveGoogleUser(profile);
      await this.startSession(user, res);
      res.redirect(config.appUrl);
    } catch (error) {
      this.failLogin(res, error);
    }
  }

  @Public()
  @Post('demo')
  @HttpCode(204)
  async startDemo(@Res({ passthrough: true }) res: Response) {
    await this.startSession(await this.demo.createUser(), res);
  }

  // Public, so signing out also works when the session has already expired.
  @Public()
  @Post('logout')
  @HttpCode(204)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const token: unknown = req.cookies[SESSION_COOKIE];
    if (typeof token === 'string') {
      await this.sessions.delete(token);
    }
    res.clearCookie(SESSION_COOKIE, sessionCookie);
  }

  private async startSession(user: User, res: Response) {
    const token = await this.sessions.create(user);
    res.cookie(SESSION_COOKIE, token, {
      ...sessionCookie,
      maxAge: SESSION_DAYS * 24 * 60 * 60 * 1000,
    });
  }

  private failLogin(res: Response, error: unknown) {
    // Log only the message: the full error can contain the client secret.
    this.logger.error(`Google login failed: ${error instanceof Error ? error.message : error}`);
    res.redirect(`${config.appUrl}/login?error=google`);
  }
}
