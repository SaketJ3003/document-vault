import { createHash, randomBytes } from 'node:crypto';

/** 32 random bytes: far too many possibilities to guess. */
export function createToken(): string {
  return randomBytes(32).toString('base64url');
}

/** We store only this hash. Someone who reads the database cannot turn it back into a token. */
export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/** The public half of the PKCE check that Google asks for. */
export function createCodeChallenge(verifier: string): string {
  return createHash('sha256').update(verifier).digest('base64url');
}
