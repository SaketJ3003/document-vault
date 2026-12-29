import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { Boat } from '../components/art/Boat';
import { Trunk } from '../components/art/Trunk';
import { Button, buttonClass } from '../components/Button';
import { DocumentGallery, GallerySkeleton } from '../components/DocumentGallery';
import { PageHeader } from '../components/Layout';
import { PaperName } from '../components/PaperName';
import { StorageLine } from '../components/StorageLine';
import { TideLine } from '../components/TideLine';
import { Icon, type IconName } from '../components/ui/Icon';
import { Card, Notice, Skeleton } from '../components/ui/surfaces';
import { getHome, type AccessEvent, type HomeData, type ShareLink } from '../lib/api';
import { EVENT_TEXT, formatDateTime, plural, timeLeft } from '../lib/format';
import { useCategory } from '../lib/useCategory';
import { useMe } from '../lib/useMe';

const MAX_LINKS_SHOWN = 4;
const MAX_EVENTS_SHOWN = 4;

const EVENT_ICONS: Record<AccessEvent['type'], IconName> = {
  OPENED: 'open',
  DOWNLOADED: 'download',
  WRONG_PASSWORD: 'lock',
};

const columns = 'grid gap-x-12 gap-y-12 lg:grid-cols-[minmax(0,1.9fr)_minmax(0,1fr)]';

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
        <Link to="/vault" className={buttonClass()}>
          Open vault
        </Link>
      </PageHeader>
      <main className="mx-auto grid max-w-6xl gap-12 px-5 pt-8 pb-16 sm:px-8 sm:pb-20">
        {home.isPending && <HomeSkeleton />}
        {home.isError && (
          <Notice
            kind="error"
            title="Your home page did not load"
            action={
              <Button look="quiet" onClick={() => home.refetch()}>
                Try again
              </Button>
            }
          >
            Check your connection, then try again.
          </Notice>
        )}
        {home.data && (
          <>
            <Section title="Active links" more={home.data.activeLinks.length > 0 && { to: '/links', label: 'All links' }}>
              <ActiveLinks links={home.data.activeLinks} />
            </Section>
            <div className={columns}>
              <Section
                title="Recent papers"
                more={home.data.recentDocuments.length > 0 && { to: '/vault', label: 'All papers' }}
              >
                {home.data.recentDocuments.length === 0 ? (
                  <NoPapers />
                ) : (
                  <DocumentGallery documents={home.data.recentDocuments} place="home" />
                )}
              </Section>
              <Section title="Recent activity">
                <Activity events={home.data.activity} />
              </Section>
            </div>
            <StorageLine used={me.storageUsedBytes} limit={me.storageLimitBytes} />
          </>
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
  const time = timeLeft(first.expiresAt).replace(' left', '');
  return links.length === 1 ? `1 link is open. It ends in ${time}.` : `${links.length} links are open. One ends in ${time}.`;
}

type SectionProps = { title: string; more?: { to: string; label: string } | false; children: ReactNode };

function Section({ title, more, children }: SectionProps) {
  return (
    <section className="min-w-0">
      <div className="mb-3 flex min-h-13 items-center justify-between gap-4">
        <h2 className="text-[1.625rem] font-semibold tracking-tight">{title}</h2>
        {more && (
          <Link to={more.to} className={`-mr-3 ${buttonClass('text')}`}>
            {more.label}
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

function ActiveLinks({ links }: { links: ShareLink[] }) {
  if (links.length === 0) {
    return (
      <Card className="flex items-center gap-6">
        <div data-category="RENT" className="w-20 shrink-0">
          <Boat folded="category" className="w-full" />
        </div>
        <p className="max-w-[48ch] text-soft">
          Open a paper and press “Share”. While its link is open, you can follow it here.
        </p>
      </Card>
    );
  }
  return (
    <ul className="grid gap-5 md:grid-cols-2">
      {links.slice(0, MAX_LINKS_SHOWN).map((link) => (
        <ActiveLink key={link.id} link={link} />
      ))}
    </ul>
  );
}

function ActiveLink({ link }: { link: ShareLink }) {
  const category = useCategory(link.document.id);
  const downloadsLeft = link.maxDownloads - link.downloadsUsed;

  return (
    <li>
      <Card className="h-full">
        <PaperName document={link.document} category={category}>
          <p className="text-soft">{timeLeft(link.expiresAt)}</p>
        </PaperName>
        <div className="mt-4 mb-2.5">
          <TideLine {...link} downloadsLeft={downloadsLeft} category={category} />
        </div>
        <p className="text-soft">
          {downloadsLeft} of {plural(link.maxDownloads, 'download')} left
        </p>
      </Card>
    </li>
  );
}

function NoPapers() {
  return (
    <div className="flex flex-wrap items-center gap-x-8 gap-y-5 rounded-card bg-wash p-7">
      <Trunk papers={['MARKSHEET', 'INSURANCE']} className="w-40" />
      <div className="min-w-52 flex-1">
        <p className="text-lg font-semibold">Your trunk is still empty</p>
        <p className="mt-1 text-soft">Open the vault and add your first paper.</p>
      </div>
    </div>
  );
}

function Activity({ events }: { events: HomeData['activity'] }) {
  if (events.length === 0) {
    return <p className="text-soft">When someone opens one of your links, you will see it here.</p>;
  }
  return (
    <ul className="grid gap-5">
      {events.slice(0, MAX_EVENTS_SHOWN).map((event) => (
        <li key={event.id} className="flex gap-4">
          <span className="grid size-11 shrink-0 place-items-center rounded-full bg-wash text-teal">
            <Icon name={EVENT_ICONS[event.type]} className="size-5.5" />
          </span>
          <div className="min-w-0">
            <p className="font-semibold">{EVENT_TEXT[event.type]}</p>
            <p className="break-words text-soft">{event.shareLink.document.name}</p>
            <p className="text-[0.9375rem] text-soft">
              {event.device}, {formatDateTime(event.createdAt)}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** The same shapes as the finished page, so nothing jumps when it arrives. */
function HomeSkeleton() {
  const title = <Skeleton className="mb-5 h-8 w-44 rounded-full" />;
  return (
    <>
      <p role="status" className="sr-only">
        Loading…
      </p>
      <div>
        {title}
        <div className="grid gap-5 md:grid-cols-2">
          <Skeleton className="h-52 rounded-card" />
          <Skeleton className="h-52 rounded-card" />
        </div>
      </div>
      <div className={columns}>
        <div>
          {title}
          <GallerySkeleton count={3} place="home" />
        </div>
        <div>
          {title}
          <Skeleton className="h-60 rounded-card" />
        </div>
      </div>
    </>
  );
}
