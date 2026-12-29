import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Button } from '../components/Button';
import { DocumentGallery } from '../components/DocumentGallery';
import { PageHeader } from '../components/Layout';
import { StorageTank } from '../components/StorageTank';
import { TideLine } from '../components/TideLine';
import { getHome, type HomeData, type ShareLink } from '../lib/api';
import { EVENT_TEXT, formatDateTime, plural } from '../lib/format';
import { useMe } from '../lib/useMe';

const MAX_LINKS_SHOWN = 4;

export function HomePage() {
  const { data: me } = useMe();
  // The key starts with "links", so creating or cancelling a link refreshes this page too.
  const home = useQuery({ queryKey: ['links', 'home'], queryFn: getHome });

  if (!me) {
    return null; // Layout has already sent visitors without a session to the login page
  }

  return (
    <>
      <PageHeader title={home.data ? headline(home.data.activeLinks) : `Welcome, ${me.name}`}>
        <Link
          to="/vault"
          className="flex min-h-12 items-center rounded-full bg-coral px-6 font-semibold text-coral-ink hover:brightness-105"
        >
          Open vault
        </Link>
      </PageHeader>
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8">
        {home.isPending && <p role="status">Loading…</p>}
        {home.isError && (
          <div role="alert" className="grid justify-items-start gap-4">
            <p>Your home page could not be loaded. Check your connection, then try again.</p>
            <Button look="quiet" onClick={() => home.refetch()}>
              Try again
            </Button>
          </div>
        )}
        {home.data && (
          <div className="grid gap-x-14 gap-y-12 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <section>
              <h2 className="mb-4 text-xl font-medium">Active links</h2>
              <ActiveLinks links={home.data.activeLinks} />
            </section>
            <section>
              <h2 className="mb-4 text-xl font-medium">Storage</h2>
              <StorageTank used={me.storageUsedBytes} limit={me.storageLimitBytes} />
            </section>
            <section>
              <h2 className="mb-4 text-xl font-medium">Recent files</h2>
              {home.data.recentDocuments.length === 0 ? (
                <p className="text-soft">No documents yet. Open the vault to upload your first one.</p>
              ) : (
                <DocumentGallery documents={home.data.recentDocuments} />
              )}
            </section>
            <section>
              <h2 className="mb-4 text-xl font-medium">Recent activity</h2>
              <Activity events={home.data.activity} />
            </section>
          </div>
        )}
      </main>
    </>
  );
}

function headline(links: ShareLink[]): string {
  const [first] = links; // the server puts the link that ends first at the top
  if (!first) {
    return 'Nothing is shared right now';
  }
  const count = links.length === 1 ? '1 link is open' : `${links.length} links are open`;
  return `${count}. The next one ends ${formatDateTime(first.expiresAt)}.`;
}

function ActiveLinks({ links }: { links: ShareLink[] }) {
  if (links.length === 0) {
    return <p className="text-soft">Open a document and choose Create link to share it.</p>;
  }
  return (
    <>
      <ul>
        {links.slice(0, MAX_LINKS_SHOWN).map((link) => {
          const downloadsLeft = link.maxDownloads - link.downloadsUsed;
          return (
            <li key={link.id} className="grid gap-2.5 border-b border-line py-4 first:pt-0">
              <p className="flex flex-wrap justify-between gap-x-6">
                <Link
                  to={`/documents/${link.document.id}`}
                  className="min-w-0 break-words font-medium underline-offset-4 hover:underline"
                >
                  {link.document.name}
                </Link>
                <span className="text-soft">Ends {formatDateTime(link.expiresAt)}</span>
              </p>
              <TideLine {...link} downloadsLeft={downloadsLeft} />
              <p className="text-soft">
                {downloadsLeft} of {plural(link.maxDownloads, 'download')} left
              </p>
            </li>
          );
        })}
      </ul>
      <Link to="/links" className="mt-2 inline-flex min-h-11 items-center underline underline-offset-4">
        All shared links
      </Link>
    </>
  );
}

function Activity({ events }: { events: HomeData['activity'] }) {
  if (events.length === 0) {
    return <p className="text-soft">When someone opens one of your links, you will see it here.</p>;
  }
  return (
    <ul>
      {events.map((event) => (
        <li key={event.id} className="border-b border-line py-3 first:pt-0">
          <p className="break-words">
            <span className="font-medium">{EVENT_TEXT[event.type]}</span>:{' '}
            {event.shareLink.document.name}
          </p>
          <p className="text-sm text-soft">
            {event.device}, {formatDateTime(event.createdAt)}
          </p>
        </li>
      ))}
    </ul>
  );
}
