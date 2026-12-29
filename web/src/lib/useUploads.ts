import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { uploadDocument } from './api';

const MAX_FILE_BYTES = 10 * 1024 * 1024;

export type Upload = { id: string; fileName: string } & (
  | { state: 'waiting' | 'uploading' | 'done' }
  | { state: 'failed'; error: string }
);

/** Uploads files one after another and remembers how each one went. */
export function useUploads() {
  const [uploads, setUploads] = useState<Upload[]>([]);
  const queryClient = useQueryClient();

  async function addFiles(files: File[]) {
    const added = files.map((file) => ({ id: crypto.randomUUID(), file }));
    setUploads((current) => [
      ...current,
      ...added.map(({ id, file }) => ({ id, fileName: file.name, state: 'waiting' as const })),
    ]);

    const change = (id: string, next: { state: 'uploading' | 'done' } | { state: 'failed'; error: string }) =>
      setUploads((current) =>
        current.map((upload) =>
          upload.id === id ? { id, fileName: upload.fileName, ...next } : upload,
        ),
      );

    for (const { id, file } of added) {
      // The server checks the size too. Checking here saves a pointless 10 MB upload.
      if (file.size > MAX_FILE_BYTES) {
        change(id, { state: 'failed', error: 'the file is larger than 10 MB' });
        continue;
      }
      change(id, { state: 'uploading' });
      try {
        await uploadDocument(file);
        change(id, { state: 'done' });
      } catch (error) {
        const reason = error instanceof Error ? error.message : 'something went wrong';
        change(id, { state: 'failed', error: reason });
      }
    }
    // Ask the server again for the list and the storage used.
    await queryClient.invalidateQueries();
  }

  return { uploads, addFiles, clearUploads: () => setUploads([]) };
}
