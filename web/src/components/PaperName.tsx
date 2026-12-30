import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { Category, ShareLink } from '../lib/api';
import { CategoryBadge, Icon } from './ui/Icon';

type Props = { document: ShareLink['document']; category?: Category; children?: ReactNode };

/** Which paper a link belongs to: its badge and its name, and something short below it. */
export function PaperName({ document, category, children }: Props) {
  return (
    <div className="flex items-center gap-4">
      {category ? (
        <CategoryBadge category={category} />
      ) : (
        <span className="grid size-13 shrink-0 place-items-center rounded-paper bg-wash text-teal">
          <Icon name="trunk" className="size-7" />
        </span>
      )}
      <div className="min-w-0">
        <Link
          to={`/documents/${document.id}`}
          className="text-lg leading-snug font-semibold break-words underline-offset-4 hover:underline"
        >
          {document.name}
        </Link>
        {children}
      </div>
    </div>
  );
}
