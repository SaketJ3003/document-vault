import type { AccessEvent } from './api';

export const EVENT_TEXT: Record<AccessEvent['type'], string> = {
  OPENED: 'Link opened',
  DOWNLOADED: 'File downloaded',
  WRONG_PASSWORD: 'Wrong password entered',
};

/** 1572864 becomes "1.5 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.ceil(bytes / 1024)} KB`;
  }
  return `${Number((bytes / 1024 / 1024).toFixed(1))} MB`;
}

const FILE_TYPES: Record<string, string> = {
  'application/pdf': 'PDF',
  'image/jpeg': 'JPG',
  'image/png': 'PNG',
};

/** "PDF, 1.2 MB" */
export function describeFile(file: { mimeType: string; sizeBytes: number }): string {
  return `${FILE_TYPES[file.mimeType] ?? 'File'}, ${formatBytes(file.sizeBytes)}`;
}

/** "29 Dec 2026" */
export function formatDate(date: string): string {
  return new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

/** "29 Dec, 9:00 pm" */
export function formatDateTime(date: string): string {
  return new Date(date).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** plural(1, 'download') is "1 download"; plural(3, 'download') is "3 downloads". */
export function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? '' : 's'}`;
}

/** "20 minutes left", "1 hour left", "3 days left" */
export function timeLeft(expiresAt: string, now = Date.now()): string {
  const minutes = Math.max(1, Math.round((new Date(expiresAt).getTime() - now) / 60_000));
  const hours = Math.round(minutes / 60);
  if (minutes < 60) {
    return `${plural(minutes, 'minute')} left`;
  }
  return hours < 24 ? `${plural(hours, 'hour')} left` : `${plural(Math.round(hours / 24), 'day')} left`;
}
