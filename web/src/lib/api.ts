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

function sendJson(path: string, method: 'POST' | 'PATCH', body: object): Promise<Response> {
  return request(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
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
  return (await sendJson(`/documents/${id}`, 'PATCH', changes)).json();
}

export async function deleteDocument(id: string): Promise<void> {
  await request(`/documents/${id}`, { method: 'DELETE' });
}

export const fileUrl = (id: string) => `/api/documents/${id}/file`;

export type LinkStatus = 'ACTIVE' | 'EXPIRED' | 'USED_UP';

export type ShareLink = {
  id: string;
  status: LinkStatus;
  expiresAt: string;
  maxDownloads: number;
  downloadsUsed: number;
  createdAt: string;
  document: { id: string; name: string };
};

export async function listLinks(documentId?: string): Promise<ShareLink[]> {
  return (await request(documentId ? `/links?documentId=${documentId}` : '/links')).json();
}

export type NewLinkOptions = { expiresInHours: number; maxDownloads: number };

/** The answer is the only time the full address is available. */
export async function createLink(
  documentId: string,
  options: NewLinkOptions,
): Promise<{ url: string; link: ShareLink }> {
  return (await sendJson(`/documents/${documentId}/links`, 'POST', options)).json();
}

export type SharedFile = {
  sharedBy: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  downloadsLeft: number;
  maxDownloads: number;
  createdAt: string;
  expiresAt: string;
};

export async function openSharedLink(token: string): Promise<SharedFile> {
  return (await request(`/public/links/${encodeURIComponent(token)}/open`, { method: 'POST' })).json();
}

export async function downloadSharedFile(token: string): Promise<Blob> {
  const path = `/public/links/${encodeURIComponent(token)}/download`;
  return (await request(path, { method: 'POST' })).blob();
}
