import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { ApiError, uploadDocument } from './api';

const MAX_FILE_BYTES = 10 * 1024 * 1024;

/** percent is how much was sent so far. A file with an error stays until it is dismissed. */
export type Upload = { id: string; fileName: string; percent: number; error?: string };

/** Uploads files one after another and remembers how each one goes. */
export function useUploads() {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const queryClient = useQueryClient();

  const change = (id: string, next: Partial<Upload>) =>
    setUploads((current) => current.map((upload) => (upload.id === id ? { ...upload, ...next } : upload)));
  const remove = (id: string) => setUploads((current) => current.filter((upload) => upload.id !== id));
  const dismissFailed = () => setUploads((current) => current.filter((upload) => !upload.error));

  async function addFiles(files: File[]) {
    const added = files.map((file) => ({ id: crypto.randomUUID(), file }));
    setUploads((current) => [...current, ...added.map(({ id, file }) => ({ id, fileName: file.name, percent: 0 }))]);

    for (const { id, file } of added) {
      // The server checks the size too. Checking here saves a pointless 10 MB upload.
      if (file.size > MAX_FILE_BYTES) {
        change(id, { error: 'The file is larger than 10 MB.' });
        continue;
      }
      try {
        await uploadDocument(file, (percent) => change(id, { percent }));
        // Load the list again first, so the finished paper takes the place of its upload.
        await queryClient.invalidateQueries({ queryKey: ['documents'] });
        remove(id);
      } catch (error) {
        change(id, { error: explain(error) });
      }
    }
    // The storage used and Home have changed too.
    await queryClient.invalidateQueries({ queryKey: ['me'] });
    await queryClient.invalidateQueries({ queryKey: ['links', 'home'] });
  }

  return { uploads, addFiles, dismissFailed };
}

/** The server explains what is wrong with a file. Anything else is a connection problem for the reader. */
function explain(error: unknown): string {
  return error instanceof ApiError && error.status < 500 && error.message
    ? `${error.message}.`
    : 'Check your connection, then try again.';
}
