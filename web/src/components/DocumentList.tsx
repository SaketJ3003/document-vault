import { Link } from 'react-router';
import { CATEGORIES, type VaultDocument } from '../lib/api';
import { describeFile, formatDate } from '../lib/format';
import type { Upload } from '../lib/useUploads';
import { UploadBar } from './DocumentGallery';
import { CategoryBadge } from './ui/Icon';

export function DocumentList({ documents, uploads }: { documents: VaultDocument[]; uploads: Upload[] }) {
  return (
    <ul className="overflow-hidden rounded-card border border-line bg-panel">
      {uploads.map((upload) => (
        <li key={upload.id} className="flex items-center gap-6 border-b border-line px-5 py-4 last:border-0">
          <span className="min-w-0 flex-1 truncate text-lg font-semibold">{upload.fileName}</span>
          <div className="w-40 shrink-0">
            <UploadBar upload={upload} />
          </div>
        </li>
      ))}
      {documents.map((document) => (
        <li key={document.id} className="border-b border-line last:border-0">
          <Link
            to={`/documents/${document.id}`}
            className="flex items-center gap-4 px-4 py-3.5 -outline-offset-4 transition duration-150 hover:bg-wash sm:gap-5 sm:px-5"
          >
            <CategoryBadge category={document.category} className="size-12" />
            <span className="grid min-w-0 flex-1 gap-x-6 sm:grid-cols-[1fr_7rem_8rem_7rem] sm:items-center">
              <span className="min-w-0 text-lg leading-snug font-semibold break-words">{document.name}</span>
              <span className="hidden text-soft sm:block">{CATEGORIES[document.category]}</span>
              <span className="text-soft">{describeFile(document)}</span>
              <span className="hidden text-soft sm:block">{formatDate(document.createdAt)}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
