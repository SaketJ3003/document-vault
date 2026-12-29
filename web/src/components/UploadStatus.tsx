import type { Upload } from '../lib/useUploads';

const TEXT = { waiting: 'Waiting', uploading: 'Uploading…', done: 'Uploaded' };

/** One line for each file, with the reason if it could not be uploaded. */
export function UploadStatus({ uploads, onClose }: { uploads: Upload[]; onClose: () => void }) {
  if (uploads.length === 0) {
    return null;
  }
  const busy = uploads.some(({ state }) => state === 'waiting' || state === 'uploading');

  return (
    <section aria-label="Uploads" className="mb-8 rounded-2xl bg-wash px-5 py-3">
      <ul role="status">
        {uploads.map((upload) => (
          <li key={upload.id} className="flex flex-wrap justify-between gap-x-6 py-2">
            <span className="min-w-0 break-words font-medium">{upload.fileName}</span>
            <span>{upload.state === 'failed' ? `Not uploaded: ${upload.error}` : TEXT[upload.state]}</span>
          </li>
        ))}
      </ul>
      {!busy && (
        <button type="button" onClick={onClose} className="min-h-11 cursor-pointer underline">
          Hide
        </button>
      )}
    </section>
  );
}
