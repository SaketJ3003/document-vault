import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { CodeChallengeMethod, OAuth2Client } from 'google-auth-library';
import { config } from '../config.js';

export type GoogleProfile = { googleId: string; email: string; name: string; avatarUrl?: string };

@Injectable()
export class GoogleService {
  /** The Google page where the person chooses an account. */
  getLoginUrl(state: string, codeChallenge: string): string {
    return this.createClient().generateAuthUrl({
      scope: ['openid', 'email', 'profile'],
      prompt: 'select_account',
      state,
      code_challenge: codeChallenge,
      code_challenge_method: CodeChallengeMethod.S256,
    });
  }

  /** Swaps the one-time code from Google for the person's verified profile. */
  async getProfile(code: string, codeVerifier: string): Promise<GoogleProfile> {
    const client = this.createClient();
    const { tokens } = await client.getToken({ code, codeVerifier });
    if (!tokens.id_token) {
      throw new Error('Google did not send an ID token');
    }
    const ticket = await client.verifyIdToken({
      idToken: tokens.id_token,
      audience: config.googleClientId,
    });
    const profile = ticket.getPayload();
    if (!profile?.email || !profile.email_verified) {
      throw new Error('Google account has no verified email');
    }
    return {
      googleId: profile.sub,
      email: profile.email,
      name: profile.name ?? profile.email,
      avatarUrl: profile.picture,
    };
  }

  private createClient(): OAuth2Client {
    if (!config.googleClientId || !config.googleClientSecret) {
      throw new ServiceUnavailableException('Google sign-in is not set up');
    }
    return new OAuth2Client({
      clientId: config.googleClientId,
      clientSecret: config.googleClientSecret,
      redirectUri: `${config.appUrl}/api/auth/google/callback`,
    });
  }
}
