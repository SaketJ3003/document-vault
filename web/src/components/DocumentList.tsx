import { Link } from 'react-router';
import { CATEGORIES, type VaultDocument } from '../lib/api';
import { describeFile, formatDate } from '../lib/format';

export function DocumentList({ documents }: { documents: VaultDocument[] }) {
  return (
    <ul className="border-t border-line">
      {documents.map((document) => (
        <li key={document.id} className="border-b border-line">
          <Link
            to={`/documents/${document.id}`}
            className="grid gap-x-6 gap-y-1 py-4 hover:bg-wash sm:grid-cols-[1fr_8rem_8rem_8rem] sm:px-3"
          >
            <span className="min-w-0 break-words font-medium">{document.name}</span>
            <span className="text-soft">{CATEGORIES[document.category]}</span>
            <span className="text-soft">{describeFile(document)}</span>
            <span className="text-soft">{formatDate(document.createdAt)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
