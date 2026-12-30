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

export async function startDemo(): Promise<void> {
  await request('/auth/demo', { method: 'POST' });
}

export async function deleteAccount(): Promise<void> {
  await request('/me', { method: 'DELETE' });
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

/** Uses XMLHttpRequest, because fetch cannot tell how much of a file has been sent. */
export function uploadDocument(file: File, onProgress: (percent: number) => void): Promise<void> {
  const body = new FormData();
  body.append('file', file);

  return new Promise((resolve, reject) => {
    const upload = new XMLHttpRequest();
    upload.open('POST', '/api/documents');
    upload.responseType = 'json';
    upload.upload.onprogress = ({ loaded, total }) => onProgress(Math.round((loaded / total) * 100));
    upload.onload = () =>
      upload.status < 300 ? resolve() : reject(new ApiError(upload.status, upload.response?.message ?? ''));
    upload.onerror = () => reject(new Error('No connection'));
    upload.send(body);
  });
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

export async function getFile(id: string): Promise<Blob> {
  return (await request(`/documents/${id}/file`)).blob();
}

export type LinkStatus = 'ACTIVE' | 'CANCELLED' | 'EXPIRED' | 'USED_UP';

export type ShareLink = {
  id: string;
  status: LinkStatus;
  hasPassword: boolean;
  expiresAt: string;
  maxDownloads: number;
  downloadsUsed: number;
  createdAt: string;
  document: { id: string; name: string };
};

export async function listLinks(documentId?: string): Promise<ShareLink[]> {
  return (await request(documentId ? `/links?documentId=${documentId}` : '/links')).json();
}

export type NewLinkOptions = {
  expiresInHours: number;
  maxDownloads: number;
  password?: string;
};

/** The answer is the only time the full address is available. */
export async function createLink(
  documentId: string,
  options: NewLinkOptions,
): Promise<{ url: string; link: ShareLink }> {
  return (await sendJson(`/documents/${documentId}/links`, 'POST', options)).json();
}

export async function cancelLink(id: string): Promise<void> {
  await request(`/links/${id}/cancel`, { method: 'POST' });
}

export type AccessEvent = {
  id: string;
  type: 'OPENED' | 'DOWNLOADED' | 'WRONG_PASSWORD';
  device: string;
  createdAt: string;
};

export type HomeData = {
  recentDocuments: VaultDocument[];
  activeLinks: ShareLink[];
  activity: (AccessEvent & { shareLink: { document: { id: string; name: string } } })[];
};

export async function getHome(): Promise<HomeData> {
  return (await request('/home')).json();
}

export async function getLinkHistory(id: string): Promise<AccessEvent[]> {
  return (await request(`/links/${id}/events`)).json();
}

export type SharedFile = {
  sharedBy: string;
  /** null when the link has a password: the file stays secret until it is right. */
  file: { name: string; mimeType: string; sizeBytes: number } | null;
  downloadsLeft: number;
  maxDownloads: number;
  createdAt: string;
  expiresAt: string;
};

export async function openSharedLink(token: string): Promise<SharedFile> {
  return (await request(`/public/links/${encodeURIComponent(token)}/open`, { method: 'POST' })).json();
}

export async function downloadSharedFile(
  token: string,
  password?: string,
): Promise<{ content: Blob; fileName: string }> {
  const path = `/public/links/${encodeURIComponent(token)}/download`;
  const response = await sendJson(path, 'POST', { password });
  // The server sends the name as: attachment; filename*=UTF-8''Rent%202026.pdf
  const encodedName = response.headers.get('Content-Disposition')?.split("''")[1];
  return {
    content: await response.blob(),
    fileName: encodedName ? decodeURIComponent(encodedName) : 'document',
  };
}
