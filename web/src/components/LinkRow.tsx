import type { ReactNode } from 'react';
import type { LinkStatus, ShareLink } from '../lib/api';
import { formatDateTime, plural } from '../lib/format';
import { TideLine } from './TideLine';

const STATUS_TEXT: Record<LinkStatus, string> = {
  ACTIVE: 'Active',
  EXPIRED: 'Expired',
  USED_UP: 'No downloads left',
};

export function LinkRow({ link, title }: { link: ShareLink; title: ReactNode }) {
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
        </span>
        <span>
          {link.status === 'EXPIRED' ? 'Ended' : 'Ends'} {formatDateTime(link.expiresAt)}
        </span>
      </p>
    </li>
  );
}
