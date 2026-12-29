import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url';
import { getFile, type VaultDocument } from './api';

export type Picture = { src: string; width: number; height: number; pages: number };

/** Draws a photo, or the first page of a PDF, as one picture. It all happens in the browser. */
export async function drawPicture(file: VaultDocument, width: number): Promise<Picture> {
  const content = await getFile(file.id);
  const canvas = document.createElement('canvas');
  const pages =
    file.mimeType === 'application/pdf'
      ? await drawFirstPage(content, canvas, width)
      : await drawPhoto(content, canvas, width);

  return { src: canvas.toDataURL('image/webp', 0.9), width: canvas.width, height: canvas.height, pages };
}

async function drawFirstPage(content: Blob, canvas: HTMLCanvasElement, width: number): Promise<number> {
  // The PDF reader is large, so it is only loaded when somebody looks at a PDF.
  const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
  pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

  const loading = pdfjs.getDocument({ data: await content.arrayBuffer() });
  try {
    const pdf = await loading.promise;
    const page = await pdf.getPage(1);
    const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    await page.render({ canvas, viewport }).promise;
    return pdf.numPages;
  } finally {
    await loading.destroy();
  }
}

async function drawPhoto(content: Blob, canvas: HTMLCanvasElement, width: number): Promise<number> {
  const photo = await createImageBitmap(content);
  const scale = Math.min(1, width / photo.width);
  canvas.width = Math.round(photo.width * scale);
  canvas.height = Math.round(photo.height * scale);
  canvas.getContext('2d')?.drawImage(photo, 0, 0, canvas.width, canvas.height);
  return 1;
}
