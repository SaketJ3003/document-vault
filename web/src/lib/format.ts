/** 1572864 becomes "1.5 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.round(bytes / 1024)} KB`;
  }
  return `${Number((bytes / 1024 / 1024).toFixed(1))} MB`;
}
