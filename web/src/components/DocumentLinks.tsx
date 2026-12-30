import { useQueries } from '@tanstack/react-query';
import { useState } from 'react';
import { getLinkHistory, type ShareLink } from '../lib/api';
import { downloadsLeft, ENDED_TEXT, EVENT_TEXT, formatDateTime, formatWhen, timeLeft } from '../lib/format';
import type { useLinks } from '../lib/useLinks';
import { Button } from './Button';
import { CancelLink } from './CancelLink';
import { ErrorText, LoadError } from './ui/ErrorText';
import { Icon } from './ui/Icon';

const LINES_SHOWN = 5;

/** Who can open this paper right now, and what happened to all its links. */
export function DocumentLinks({ query, open, ended, now }: ReturnType<typeof useLinks>) {
  if (query.isError) {
    return <LoadError what="The links" onRetry={() => query.refetch()} />;
  }
  if (!open || !ended) {
    return <p role="status">Loading the links…</p>;
  }
  const big = open.length > 1 ? 'text-[26px]' : 'text-[38px]';

  return (
    <div className="grid min-w-0 gap-5 sm:pb-6">
      <div aria-live="polite" className="grid gap-4">
        {open.length === 0 && (
          <div>
            <p className="text-[30px] leading-[1.04] font-bold tracking-[-0.03em]">Only you can open this</p>
            <p className="mt-1.5 font-medium">Share it to make a link that closes by itself.</p>
          </div>
        )}
        {open.map((link) => (
          <div key={link.id} className="flex flex-wrap items-end justify-between gap-x-5 gap-y-2.5">
            <div>
              <p className={`leading-[1.04] font-bold tracking-[-0.03em] ${big}`}>{timeLeft(link.expiresAt, now)}</p>
              <p className="mt-1 text-base font-medium">{downloadsLeft(link)}</p>
              {link.hasPassword && <NeedsPassword />}
            </div>
            <CancelLink link={link} />
          </div>
        ))}
      </div>
      <History links={[...open, ...ended]} />
    </div>
  );
}

export function NeedsPassword() {
  return (
    <p className="flex items-center gap-1.5 font-medium">
      <Icon name="lock" className="size-4" /> Needs a password
    </p>
  );
}

type Line = { id: string; at: string; text: string };

/** One history for all links of the paper, newest first. */
function History({ links }: { links: ShareLink[] }) {
  const [showAll, setShowAll] = useState(false);
  const histories = useQueries({
    queries: links.map((link) => ({ queryKey: ['links', link.id, 'history'], queryFn: () => getLinkHistory(link.id) })),
  });
  if (links.length === 0) {
    return null;
  }
  const lines: Line[] = links.flatMap((link, index) => [
    ...(histories[index].data ?? []).map((event) => ({
      id: event.id,
      at: event.createdAt,
      text: `${EVENT_TEXT[event.type]}, ${event.device}`,
    })),
    ...startAndEnd(link),
  ]);
  lines.sort((a, b) => Date.parse(b.at) - Date.parse(a.at));

  return (
    <section>
      <h2 className="mb-1.5 text-[17px] font-bold">History</h2>
      {histories.some((history) => history.isError) && (
        <ErrorText className="mb-2">Part of the history did not load. Reload the page to try again.</ErrorText>
      )}
      <ul className="border-t-[1.5px] border-ink font-medium">
        {(showAll ? lines : lines.slice(0, LINES_SHOWN)).map(({ id, at, text }) => (
          <li key={id} className="flex gap-3 border-b border-ink/45 py-1.5">
            <time dateTime={at} title={formatDateTime(at)} className="w-18 shrink-0 font-bold">
              {formatWhen(at)}
            </time>
            <span className="min-w-0">{text}</span>
          </li>
        ))}
      </ul>
      {lines.length > LINES_SHOWN && (
        <Button look="text" className="mt-1 -ml-1.5" onClick={() => setShowAll(!showAll)}>
          {showAll ? 'Show less' : `Show all ${lines.length}`}
        </Button>
      )}
    </section>
  );
}

function startAndEnd(link: ShareLink): Line[] {
  const lines = [{ id: `${link.id}-start`, at: link.createdAt, text: 'Link created' }];
  if (link.status === 'CANCELLED' && link.cancelledAt) {
    lines.push({ id: `${link.id}-end`, at: link.cancelledAt, text: 'Link cancelled' });
  }
  if (link.status === 'EXPIRED') {
    lines.push({ id: `${link.id}-end`, at: link.expiresAt, text: `Link closed. ${ENDED_TEXT.EXPIRED}` });
  }
  return lines;
}
