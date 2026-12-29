/** The files we accept, and the bytes that each real file of that type starts with. */
const FILE_TYPES = [
  { mimeType: 'application/pdf', ending: '.pdf', firstBytes: Buffer.from('%PDF-') },
  { mimeType: 'image/jpeg', ending: '.jpg', firstBytes: Buffer.from([0xff, 0xd8, 0xff]) },
  {
    mimeType: 'image/png',
    ending: '.png',
    firstBytes: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  },
];

/**
 * Finds the type from the contents. The name and the type sent by the browser are ignored,
 * because anyone can rename virus.exe to marksheet.pdf.
 */
export function detectMimeType(content: Buffer): string | null {
  const type = FILE_TYPES.find(({ firstBytes }) =>
    content.subarray(0, firstBytes.length).equals(firstBytes),
  );
  return type?.mimeType ?? null;
}

/** "Rent 2026" becomes "Rent 2026.pdf". The ending always matches the real type. */
export function fullFileName(document: { name: string; mimeType: string }): string {
  const type = FILE_TYPES.find(({ mimeType }) => mimeType === document.mimeType);
  return document.name + (type?.ending ?? '');
}
