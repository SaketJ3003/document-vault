import argon2 from 'argon2';

export const MAX_ATTEMPTS = 5;
export const LOCK_MINUTES = 15;

/**
 * Argon2 is slow and uses a lot of memory on purpose, so guessing millions of passwords from a
 * stolen database is not practical. It adds a random salt, so equal passwords get different hashes.
 * These settings follow the OWASP advice for small servers: 19 MB of memory, 2 rounds.
 */
export function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, { memoryCost: 19 * 1024, timeCost: 2, parallelism: 1 });
}

export function isCorrectPassword(hash: string, password: string): Promise<boolean> {
  return argon2.verify(hash, password);
}
