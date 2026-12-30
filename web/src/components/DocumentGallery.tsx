import { Link } from 'react-router';
import type { VaultDocument } from '../lib/api';
import { describeFile } from '../lib/format';
import type { Upload } from '../lib/useUploads';
import { PaperTile } from './PaperTile';
import { Icon } from './ui/Icon';
import { Skeleton } from './ui/surfaces';

const grid = 'grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 sm:gap-y-10';
const COLUMNS = { vault: 'sm:grid-cols-3 lg:grid-cols-4', home: 'sm:grid-cols-3' };

type Props = { documents: VaultDocument[]; uploads?: Upload[]; place?: keyof typeof COLUMNS };

export function DocumentGallery({ documents, uploads = [], place = 'vault' }: Props) {
  return (
    <ul className={`${grid} ${COLUMNS[place]}`}>
      {uploads.map((upload) => (
        <li key={upload.id} className="min-w-0">
          <div className="grid aspect-[5/6] content-center justify-items-center gap-5 rounded-card bg-wash p-5">
            <Icon name="trunk" className="size-12 text-teal" />
            <UploadBar upload={upload} />
          </div>
          <p className="mt-3 truncate text-lg font-semibold">{upload.fileName}</p>
        </li>
      ))}
      {documents.map((document) => (
        <li key={document.id} className="min-w-0">
          <Link to={`/documents/${document.id}`} className="group block rounded-card">
            <PaperTile document={document} />
            <span className="mt-3 block text-lg leading-snug font-semibold break-words underline-offset-4 group-hover:underline">
              {document.name}
            </span>
            <span className="text-soft">{describeFile(document)}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** How much of a file has been sent. */
export function UploadBar({ upload }: { upload: Upload }) {
  const words = upload.percent === 0 ? 'Waiting…' : upload.percent < 100 ? `${upload.percent}%` : 'Checking the file…';
  return (
    <div className="grid w-full gap-2 text-center">
      <div
        role="progressbar"
        aria-label={`Adding ${upload.fileName}`}
        aria-valuenow={upload.percent}
        className="h-2.5 overflow-hidden rounded-full bg-panel"
      >
        <div className="h-full rounded-full bg-teal transition-[width] duration-200" style={{ width: `${upload.percent}%` }} />
      </div>
      <span className="text-soft">{words}</span>
    </div>
  );
}

export function GallerySkeleton({ count, place = 'vault' }: { count: number; place?: keyof typeof COLUMNS }) {
  return (
    <div className={`${grid} ${COLUMNS[place]}`}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Skeleton className="aspect-[5/6] rounded-card" />
          <Skeleton className="mt-4 h-5 w-4/5 rounded-full" />
          <Skeleton className="mt-2.5 h-4 w-2/5 rounded-full" />
        </div>
      ))}
    </div>
  );
}
