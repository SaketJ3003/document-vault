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
    // Validation errors arrive as a list.
    const message = Array.isArray(body?.message) ? body.message.join('. ') : body?.message;
    throw new ApiError(response.status, message ?? 'Something went wrong');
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

export const CATEGORIES = {
  MARKSHEET: 'Marksheet',
  BILL: 'Bill',
  INSURANCE: 'Insurance',
  RENT: 'Rent',
  OTHER: 'Other',
} as const;
export type Category = keyof typeof CATEGORIES;

export type VaultDocument = {
  id: string;
  name: string;
  category: Category;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
};

export type DocumentPage = { items: VaultDocument[]; total: number; pages: number };

export async function listDocuments(filters: URLSearchParams): Promise<DocumentPage> {
  return (await request(`/documents?${filters}`)).json();
}

export async function getDocument(id: string): Promise<VaultDocument> {
  return (await request(`/documents/${id}`)).json();
}

export async function uploadDocument(file: File): Promise<VaultDocument> {
  const body = new FormData();
  body.append('file', file);
  return (await request('/documents', { method: 'POST', body })).json();
}

export async function updateDocument(
  id: string,
  changes: { name?: string; category?: Category },
): Promise<VaultDocument> {
  const response = await request(`/documents/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(changes),
  });
  return response.json();
}

export async function deleteDocument(id: string): Promise<void> {
  await request(`/documents/${id}`, { method: 'DELETE' });
}

export const fileUrl = (id: string) => `/api/documents/${id}/file`;
