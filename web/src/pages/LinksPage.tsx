import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button, buttonClass } from '../components/Button';
import { CancelLink } from '../components/CancelLink';
import { NeedsPassword } from '../components/DocumentLinks';
import { Folder, FolderShape } from '../components/Folder';
import { ErrorText, LoadError } from '../components/ui/ErrorText';
import { getLinkHistory, type ShareLink } from '../lib/api';
import { downloadsLeft, ENDED_TEXT, EVENT_TEXT, formatDateTime, timeLeft } from '../lib/format';
import { useLinks } from '../lib/useLinks';

export function LinksPage() {
  const { query, open = [], ended = [], now } = useLinks();

  return (
    <main className="page-width grid gap-8 pt-6 pb-14">
      <h1 className="page-title">Shared links</h1>
      {query.isPending && (
        <>
          <p role="status" className="sr-only">
            Loading your links…
          </p>
          <FolderShape className="h-32" />
        </>
      )}
      {query.isError && <LoadError what="Your links" onRetry={() => query.refetch()} />}
      {query.data?.length === 0 && (
        <div>
          <h2 className="section-title">You have not shared anything yet.</h2>
          <p className="mt-1 mb-4 text-muted">Open a paper and press Share. Its link appears here until it closes.</p>
          <Link to="/vault" className={buttonClass()}>
            Open vault
          </Link>
        </div>
      )}
      {open.length > 0 && (
        <LinkGroup title="Open now">
          {open.map((link) => (
            <LinkFolder key={link.id} link={link} left={timeLeft(link.expiresAt, now)} />
          ))}
        </LinkGroup>
      )}
      {ended.length > 0 && (
        <LinkGroup title="Ended">
          {ended.map((link) => (
            <LinkFolder key={link.id} link={link} />
          ))}
        </LinkGroup>
      )}
    </main>
  );
}

function LinkGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="section-title mb-3">{title}</h2>
      <ul className="grid gap-3.5">{children}</ul>
    </section>
  );
}

/** One share link. left is how much time it still has, and missing when it has ended. */
function LinkFolder({ link, left }: { link: ShareLink; left?: string }) {
  const [showHistory, setShowHistory] = useState(false);

  return (
    <li>
      <Folder live={Boolean(left)} tab="w-[42%] sm:w-[26%]" front="px-4 py-3.5 sm:px-5">
        <div className="grid items-center gap-x-6 gap-y-3 sm:grid-cols-[1.6fr_1fr_13rem]">
          <div className="min-w-0">
            <h3 className="line-clamp-2 text-lg leading-[1.15] font-bold tracking-[-0.02em] break-words">
              <Link to={`/documents/${link.document.id}`} className="underline-offset-4 hover:underline">
                {link.document.name}
              </Link>
            </h3>
            <p className="text-sm">Created {formatDateTime(link.createdAt)}</p>
          </div>
          <div>
            {left ? (
              <>
                <p className="text-[22px] leading-[1.15] font-bold tracking-[-0.02em]">{left}</p>
                <p className="font-medium">{downloadsLeft(link)}</p>
              </>
            ) : (
              <p className="text-base font-bold">{ENDED_TEXT[link.status]}</p>
            )}
            {link.hasPassword && <NeedsPassword />}
          </div>
          <div className="flex gap-2 max-sm:*:flex-1 sm:justify-end">
            <Button aria-expanded={showHistory} onClick={() => setShowHistory(!showHistory)}>
              {showHistory ? 'Hide history' : 'History'}
            </Button>
            {left && <CancelLink link={link} />}
          </div>
        </div>
        {showHistory && <LinkHistory linkId={link.id} />}
      </Folder>
    </li>
  );
}

function LinkHistory({ linkId }: { linkId: string }) {
  const history = useQuery({ queryKey: ['links', linkId, 'history'], queryFn: () => getLinkHistory(linkId) });

  return (
    <div className="mt-3.5 border-t-[1.5px] border-ink pt-2.5">
      {history.isPending && <p role="status">Loading history…</p>}
      {history.isError && <ErrorText>The history did not load. Hide it and try again.</ErrorText>}
      {history.data?.length === 0 && <p>Nobody has opened this link yet.</p>}
      <ul className="grid gap-1.5">
        {history.data?.map((event) => (
          <li key={event.id} className="flex flex-wrap gap-x-4">
            <time dateTime={event.createdAt} className="w-32 font-bold">
              {formatDateTime(event.createdAt)}
            </time>
            <span>
              {EVENT_TEXT[event.type]}, {event.device}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
