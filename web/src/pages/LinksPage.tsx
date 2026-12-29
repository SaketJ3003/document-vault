import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Boat } from '../components/art/Boat';
import { Button, buttonClass } from '../components/Button';
import { ShortHeader } from '../components/Layout';
import { LinkCard } from '../components/LinkCard';
import { PaperName } from '../components/PaperName';
import { Notice, Skeleton } from '../components/ui/surfaces';
import { listLinks, type ShareLink } from '../lib/api';
import { useCategory } from '../lib/useCategory';

const grid = 'grid items-start gap-5 lg:grid-cols-2';

export function LinksPage() {
  const links = useQuery({ queryKey: ['links'], queryFn: () => listLinks() });
  const active = links.data?.filter((link) => link.status === 'ACTIVE') ?? [];
  const ended = links.data?.filter((link) => link.status !== 'ACTIVE') ?? [];

  return (
    <>
      <ShortHeader />
      <main className="mx-auto max-w-6xl px-5 pt-7 pb-16 sm:px-8 sm:pt-10 sm:pb-24">
        <h1 className="flex min-h-13 items-center text-[2.6rem] leading-none font-light tracking-tight sm:text-5xl">
          Shared links
        </h1>
        <div className="mt-7 grid gap-12">
          {links.isPending && (
            <>
              <p role="status" className="sr-only">
                Loading your links…
              </p>
              <div>
                <Skeleton className="mb-4 h-8 w-40 rounded-full" />
                <div className={grid}>
                  <Skeleton className="h-64 rounded-card" />
                  <Skeleton className="h-64 rounded-card" />
                </div>
              </div>
            </>
          )}
          {links.isError && (
            <Notice
              kind="error"
              title="Your links did not load"
              action={
                <Button look="quiet" onClick={() => links.refetch()}>
                  Try again
                </Button>
              }
            >
              Check your connection, then try again.
            </Notice>
          )}
          {links.data?.length === 0 && <NothingShared />}
          {active.length > 0 && <LinkGroup title="Sailing now" links={active} />}
          {ended.length > 0 && <LinkGroup title="Ended" links={ended} />}
        </div>
      </main>
    </>
  );
}

function LinkGroup({ title, links }: { title: string; links: ShareLink[] }) {
  return (
    <section>
      <h2 className="mb-4 text-[1.625rem] font-semibold tracking-tight">{title}</h2>
      <ul className={grid}>
        {links.map((link) => (
          <PaperLink key={link.id} link={link} />
        ))}
      </ul>
    </section>
  );
}

function PaperLink({ link }: { link: ShareLink }) {
  const category = useCategory(link.document.id);
  return <LinkCard link={link} category={category} paper={<PaperName document={link.document} category={category} />} />;
}

function NothingShared() {
  return (
    <div className="grid justify-items-center rounded-card bg-wash px-6 py-14 text-center">
      <div data-category="RENT" className="w-32">
        <Boat folded="category" className="w-full" />
      </div>
      <h2 className="mt-7 text-3xl font-light tracking-tight">You have not shared anything</h2>
      <p className="mt-3 max-w-[44ch] text-soft">
        Open a paper and press “Share”. It sails out as a link that closes by itself, and you can follow it here.
      </p>
      <Link to="/vault" className={`mt-6 ${buttonClass()}`}>
        Open your vault
      </Link>
    </div>
  );
}
