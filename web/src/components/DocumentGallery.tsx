import { Link } from 'react-router';
import type { VaultDocument } from '../lib/api';
import { describeFile } from '../lib/format';
import { DocumentSheet } from './DocumentSheet';

export function DocumentGallery({ documents }: { documents: VaultDocument[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-[repeat(auto-fill,minmax(160px,1fr))]">
      {documents.map((document) => (
        <li key={document.id} className="min-w-0">
          <Link to={`/documents/${document.id}`} className="group block rounded-2xl">
            <div className="transition duration-200 group-hover:-translate-y-1">
              <DocumentSheet document={document} />
            </div>
            <span className="mt-3 block break-words font-medium">{document.name}</span>
            <span className="text-sm text-soft">{describeFile(document)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
