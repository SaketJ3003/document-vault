import { useState, type ReactNode } from 'react';
import type { LinkStatus, ShareLink } from '../lib/api';
import { formatDateTime, plural } from '../lib/format';
import { CancelLink } from './CancelLink';
import { LinkHistory } from './LinkHistory';
import { TideLine } from './TideLine';

const STATUS_TEXT: Record<LinkStatus, string> = {
  ACTIVE: 'Active',
  CANCELLED: 'Cancelled',
  EXPIRED: 'Expired',
  USED_UP: 'No downloads left',
};

export function LinkRow({ link, title }: { link: ShareLink; title: ReactNode }) {
  const [showHistory, setShowHistory] = useState(false);
  const downloadsLeft = link.maxDownloads - link.downloadsUsed;
  const active = link.status === 'ACTIVE';

  return (
    <li className="grid gap-2.5 border-b border-line py-5">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <span className="min-w-0 break-words font-medium">{title}</span>
        <span className={active ? 'font-semibold' : 'text-soft'}>{STATUS_TEXT[link.status]}</span>
      </div>
      {active && <TideLine {...link} downloadsLeft={downloadsLeft} />}
      <p className="flex flex-wrap justify-between gap-x-6 text-soft">
        <span>
          {downloadsLeft} of {plural(link.maxDownloads, 'download')} left
          {link.hasPassword && ', password needed'}
        </span>
        {active && <span>Ends {formatDateTime(link.expiresAt)}</span>}
        {link.status === 'EXPIRED' && <span>Ended {formatDateTime(link.expiresAt)}</span>}
      </p>
      <div className="flex flex-wrap gap-x-6">
        <button
          type="button"
          aria-expanded={showHistory}
          onClick={() => setShowHistory(!showHistory)}
          className="min-h-11 cursor-pointer underline underline-offset-4"
        >
          {showHistory ? 'Hide history' : 'History'}
        </button>
        {active && <CancelLink linkId={link.id} />}
      </div>
      {showHistory && <LinkHistory linkId={link.id} />}
    </li>
  );
}
