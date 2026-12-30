import { useQuery } from '@tanstack/react-query';
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { Button, buttonClass } from '../components/Button';
import { CancelLink } from '../components/CancelLink';
import { Folder, FolderShape } from '../components/Folder';
import { useAddDocument } from '../components/Layout';
import { PaperSheet } from '../components/PaperSheet';
import { SharePanel } from '../components/SharePanel';
import { LoadError } from '../components/ui/ErrorText';
import { getDocument, getHome, listDocuments, type HomeData, type ShareLink, type VaultDocument } from '../lib/api';
import { describeDocument, downloadsLeft, EVENT_TEXT, formatBytes, formatDateTime, formatWhen, plural, timeLeft } from '../lib/format';
import { useLinks } from '../lib/useLinks';
import { useMe } from '../lib/useMe';

const MAX_PRIVATE_SHOWN = 2;
const MAX_EVENTS_SHOWN = 5;

export function HomePage() {
  const { data: me } = useMe();
  const { query: links, open, now } = useLinks();
  const documents = useQuery({
    queryKey: ['documents', 'page=1'],
    queryFn: () => listDocuments(new URLSearchParams({ page: '1' })),
  });
  // The key starts with "links", so creating or cancelling a link refreshes the activity too.
  const home = useQuery({ queryKey: ['links', 'home'], queryFn: getHome });
  // A folder whose link was cancelled here stays in its place and turns blue.
  const [cancelled, setCancelled] = useState<ShareLink[]>([]);

  if (!me) {
    return null; // Layout has already sent visitors without a session to the login page
  }

  // One folder for each paper, with the link that ends first.
  const shared = onePerPaper([...(open ?? []), ...cancelled]).sort(
    (a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt),
  );
  const isPrivate = (document: VaultDocument) => !shared.some((link) => link.document.id === document.id);
  const loading = links.isPending || documents.isPending;

  return (
    <main className="page-width grid gap-9 pt-6 pb-14 sm:pt-8">
      <h1 aria-live="polite" className="page-title max-w-[15em]">
        {open ? headline(open, now) : `Welcome, ${me.name}`}
      </h1>
      {loading && <Loading />}
      {links.isError && <LoadError what="Your links" onRetry={() => links.refetch()} />}
      {documents.isError && <LoadError what="Your papers" onRetry={() => documents.refetch()} />}
      {shared.length > 0 && (
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
          {shared.map((link) => (
            <SharedFolder
              key={link.document.id}
              paper={link.document}
              links={open?.filter((other) => other.document.id === link.document.id) ?? []}
              now={now}
              onCancelled={(ended) => setCancelled((before) => [...before, ended])}
            />
          ))}
        </div>
      )}
      {!loading && documents.data && open && (
        <PrivatePapers
          documents={documents.data.items.filter(isPrivate).slice(0, MAX_PRIVATE_SHOWN)}
          isEmpty={documents.data.total === 0}
        />
      )}
      <Activity events={home.data?.activity} failed={home.isError} onRetry={() => home.refetch()}>
        {formatBytes(me.storageUsedBytes)} of {formatBytes(me.storageLimitBytes)} used
      </Activity>
    </main>
  );
}

function headline(links: ShareLink[], now: number): string {
  const [first] = links;
  if (!first) {
    return 'No links are open.';
  }
  const time = timeLeft(first.expiresAt, now).replace(' left', '');
  return links.length === 1 ? `1 link is open. It ends in ${time}.` : `${links.length} links are open. One ends in ${time}.`;
}

/** Keeps the first link of each paper. */
function onePerPaper(links: ShareLink[]): ShareLink[] {
  return links.filter((link, index) => links.findIndex((other) => other.document.id === link.document.id) === index);
}

type SharedFolderProps = {
  paper: ShareLink['document'];
  /** The open links of this paper, soonest first. None after the last one was cancelled. */
  links: ShareLink[];
  now: number;
  onCancelled: (link: ShareLink) => void;
};

function SharedFolder({ paper, links, now, onCancelled }: SharedFolderProps) {
  const [lookingInside, setLookingInside] = useState(false);
  const [sharing, setSharing] = useState(false);
  // The list of links has only the paper's name, so the rest is asked separately.
  const { data: document } = useQuery({
    queryKey: ['document', paper.id],
    queryFn: () => getDocument(paper.id),
    retry: false,
  });
  const [link, ...others] = links;
  const address = `/documents/${paper.id}`;

  return (
    <section aria-label={paper.name} className="flex min-w-0">
      <Folder
        live={Boolean(link)}
        className="min-w-0 flex-1"
        front="flex min-h-42 flex-col justify-between gap-3 p-4 sm:px-5"
        back={<PaperSheet document={document} raised={lookingInside} className="h-12 sm:h-20" />}
      >
        <div>
          <h2 className="line-clamp-2 text-xl leading-[1.15] font-bold tracking-[-0.02em] break-words">
            <Link to={address} className="underline-offset-4 hover:underline">
              {paper.name}
            </Link>
          </h2>
          <p className="min-h-[1.4em]">{document && describeDocument(document)}</p>
        </div>
        <div className="flex flex-wrap items-baseline justify-between gap-x-4">
          <span className={`font-bold tracking-[-0.02em] ${link ? 'text-[22px]' : 'text-base'}`}>
            {link ? timeLeft(link.expiresAt, now) : 'Link cancelled'}
          </span>
          <span className="font-medium">{link ? downloadsLeft(link) : 'Only you can open this'}</span>
          {others.length > 0 && <span className="basis-full">and {plural(others.length, 'more link')} open</span>}
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:*:flex-1">
          <Link to={address} className={`sm:hidden ${buttonClass()}`}>
            Open
          </Link>
          <Button className="max-sm:hidden" aria-pressed={lookingInside} onClick={() => setLookingInside(!lookingInside)}>
            {lookingInside ? 'Put back' : 'Look inside'}
          </Button>
          {link ? (
            <>
              <CancelLink link={link} onCancelled={() => onCancelled(link)} />
              <Link to={address} className={`max-sm:hidden ${buttonClass('text')}`}>
                History
              </Link>
            </>
          ) : (
            <Button look="second" disabled={!document} onClick={() => setSharing(true)}>
              Share again
            </Button>
          )}
        </div>
      </Folder>
      {sharing && document && <SharePanel document={document} onClose={() => setSharing(false)} />}
    </section>
  );
}

function PrivatePapers({ documents, isEmpty }: { documents: VaultDocument[]; isEmpty: boolean }) {
  const openAdd = useAddDocument();
  return (
    <section>
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="section-title">Only you can open these</h2>
        <Link to="/vault" className="font-semibold underline underline-offset-4 hover:decoration-2">
          Open vault
        </Link>
      </div>
      <div className="grid gap-x-6 gap-y-7 sm:grid-cols-3">
        {documents.map((document) => (
          <PrivateFolder key={document.id} document={document} />
        ))}
        <button
          type="button"
          onClick={() => openAdd()}
          className="min-h-24 cursor-pointer rounded-[14px] border-2 border-dashed border-dash font-semibold transition-colors duration-150 hover:bg-ink/5 sm:mt-4 sm:min-h-40"
        >
          {isEmpty ? 'Add your first paper' : 'Add document'}
        </button>
      </div>
    </section>
  );
}

function PrivateFolder({ document }: { document: VaultDocument }) {
  const [lookingInside, setLookingInside] = useState(false);
  const [sharing, setSharing] = useState(false);
  const address = `/documents/${document.id}`;

  return (
    <section aria-label={document.name} className="flex min-w-0">
      <Folder
        live={false}
        className="min-w-0 flex-1"
        front="flex min-h-30 flex-col justify-between gap-3 p-4"
        back={<PaperSheet document={document} raised={lookingInside} className="h-12 sm:h-13" />}
      >
        <div>
          <h3 className="line-clamp-2 text-[17px] leading-[1.15] font-bold tracking-[-0.02em] break-words">
            <Link to={address} className="underline-offset-4 hover:underline">
              {document.name}
            </Link>
          </h3>
          <p className="text-sm">{describeDocument(document)}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 max-sm:*:flex-1">
          <Link to={address} className={`sm:hidden ${buttonClass()}`}>
            Open
          </Link>
          <Button className="max-sm:hidden" aria-pressed={lookingInside} onClick={() => setLookingInside(!lookingInside)}>
            {lookingInside ? 'Put back' : 'Look inside'}
          </Button>
          <Button look="second" onClick={() => setSharing(true)}>
            Share
          </Button>
        </div>
      </Folder>
      {sharing && <SharePanel document={document} onClose={() => setSharing(false)} />}
    </section>
  );
}

type ActivityProps = {
  events?: HomeData['activity'];
  failed: boolean;
  onRetry: () => void;
  children: ReactNode;
};

function Activity({ events, failed, onRetry, children }: ActivityProps) {
  return (
    <section className="grid gap-x-10 gap-y-4 border-t-[1.5px] border-ink pt-5 sm:grid-cols-[13rem_1fr]">
      <div>
        <h2 className="section-title">Recent activity</h2>
        <p className="mt-1 text-sm text-muted">{children}</p>
      </div>
      {failed && <LoadError what="The activity" onRetry={onRetry} />}
      {events?.length === 0 && (
        <p className="text-muted">When someone opens one of your links, you will see it here.</p>
      )}
      {events && events.length > 0 && (
        <ul className="grid gap-2.5">
          {events.slice(0, MAX_EVENTS_SHOWN).map((event) => (
            <li key={event.id} className="grid grid-cols-[4.75rem_1fr] gap-x-2 sm:grid-cols-[4.75rem_1fr_11rem]">
              <time dateTime={event.createdAt} title={formatDateTime(event.createdAt)} className="font-bold">
                {formatWhen(event.createdAt)}
              </time>
              <span className="min-w-0 break-words">
                {event.shareLink.document.name}, {EVENT_TEXT[event.type].toLowerCase()}
              </span>
              <span className="text-muted max-sm:col-start-2 max-sm:text-sm">{event.device}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Loading() {
  return (
    <div className="grid gap-6 sm:grid-cols-2">
      <p role="status" className="sr-only">
        Loading…
      </p>
      <FolderShape className="h-60" />
      <FolderShape className="h-60 max-sm:hidden" />
    </div>
  );
}
