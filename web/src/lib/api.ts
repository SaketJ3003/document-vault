export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Every call to our server goes through here, so errors are handled in one way. */
async function request(path: string, options?: RequestInit): Promise<Response> {
  const response = await fetch(`/api${path}`, options);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new ApiError(response.status, body?.message ?? 'Something went wrong');
  }
  return response;
}

export type Me = {
  name: string;
  email: string | null;
  avatarUrl: string | null;
  isDemo: boolean;
  storageUsedBytes: number;
  storageLimitBytes: number;
};

/** Returns null when nobody is signed in. */
export async function getMe(): Promise<Me | null> {
  try {
    return await (await request('/me')).json();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      return null;
    }
    throw error;
  }
}

export async function signOut(): Promise<void> {
  await request('/auth/logout', { method: 'POST' });
}
