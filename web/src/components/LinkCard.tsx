import { useState, type ReactNode } from 'react';
import type { Category, LinkStatus, ShareLink } from '../lib/api';
import { formatDateTime, plural, timeLeft } from '../lib/format';
import { Button } from './Button';
import { CancelLink } from './CancelLink';
import { LinkHistory } from './LinkHistory';
import { TideLine } from './TideLine';
import { Icon } from './ui/Icon';
import { Card } from './ui/surfaces';

const ENDED_TEXT: Record<Exclude<LinkStatus, 'ACTIVE'>, string> = {
  CANCELLED: 'Cancelled',
  EXPIRED: 'Time ran out',
  USED_UP: 'No downloads left',
};

type Props = {
  link: ShareLink;
  category?: Category;
  /** Which paper it is. Left out on the page of that paper. */
  paper?: ReactNode;
};

/** One share link: what is left of it, and who used it. */
export function LinkCard({ link, category, paper }: Props) {
  const [showHistory, setShowHistory] = useState(false);
  const downloadsLeft = link.maxDownloads - link.downloadsUsed;

  return (
    <li>
      <Card className="pb-3 sm:pb-3">
        {paper && <div className="mb-5">{paper}</div>}
        {link.status === 'ACTIVE' ? (
          <>
            <p className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="text-lg font-semibold">{timeLeft(link.expiresAt)}</span>
              <span className="text-soft">
                {downloadsLeft} of {plural(link.maxDownloads, 'download')} left
              </span>
            </p>
            <div className="mt-2 mb-3">
              <TideLine {...link} downloadsLeft={downloadsLeft} category={category} />
            </div>
          </>
        ) : (
          <p className="text-lg font-semibold">{ENDED_TEXT[link.status]}</p>
        )}
        <p className="text-soft">Created {formatDateTime(link.createdAt)}</p>
        {link.hasPassword && (
          <p className="mt-1 flex items-center gap-2 text-soft">
            <Icon name="lock" className="size-5 text-teal" /> Needs a password
          </p>
        )}
        <div className="-mx-3 mt-1 flex flex-wrap justify-between">
          <Button
            look="text"
            icon="history"
            aria-expanded={showHistory}
            onClick={() => setShowHistory(!showHistory)}
          >
            {showHistory ? 'Hide history' : 'History'}
          </Button>
          {link.status === 'ACTIVE' && <CancelLink linkId={link.id} />}
        </div>
        {showHistory && (
          <div className="mt-1 mb-4">
            <LinkHistory linkId={link.id} />
          </div>
        )}
      </Card>
    </li>
  );
}
