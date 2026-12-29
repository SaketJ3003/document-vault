export const MAX_NAME_LENGTH = 150;

/** Turns "C:\\files\\Rent 2026.pdf" into "Rent 2026". */
export function nameFromUpload(originalName: string): string {
  const lastPart = originalName.split(/[/\\]/).pop() ?? '';
  const name = lastPart
    .replace(/\.(pdf|jpe?g|png)$/i, '')
    .replace(/\p{Cc}/gu, '') // invisible control characters
    .trim();
  return Array.from(name).slice(0, MAX_NAME_LENGTH).join('') || 'Untitled';
}

/** The header that tells the browser to show or save a file. Works for names in any language. */
export function contentDisposition(kind: 'inline' | 'attachment', fileName: string): string {
  const encoded = encodeURIComponent(fileName).replace(
    /['()*]/g,
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return `${kind}; filename*=UTF-8''${encoded}`;
}
