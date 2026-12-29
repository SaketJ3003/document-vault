import type { CookieOptions } from 'express';
import { config } from '../config.js';

export const SESSION_COOKIE = 'session';
export const LOGIN_COOKIE = 'google_login';

const base: CookieOptions = {
  httpOnly: true, // JavaScript on the page cannot read it
  secure: config.isProduction, // sent only over https when live
  sameSite: 'lax', // not sent with requests that other websites make in the background
};

export const sessionCookie: CookieOptions = { ...base, path: '/' };
export const loginCookie: CookieOptions = { ...base, path: '/api/auth/google' };
