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
