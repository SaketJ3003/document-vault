import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { Button } from '../components/Button';
import { PageHeader } from '../components/Layout';
import { LinkRow } from '../components/LinkRow';
import { listLinks, type ShareLink } from '../lib/api';

export function LinksPage() {
  const links = useQuery({ queryKey: ['links'], queryFn: () => listLinks() });
  const active = links.data?.filter((link) => link.status === 'ACTIVE') ?? [];
  const ended = links.data?.filter((link) => link.status !== 'ACTIVE') ?? [];

  return (
    <>
      <PageHeader title="Shared links" />
      <main className="mx-auto grid max-w-6xl gap-14 px-5 py-10 sm:px-8">
        {links.isPending && <p role="status">Loading your links…</p>}
        {links.isError && (
          <div role="alert" className="grid justify-items-start gap-4">
            <p>Your links could not be loaded. Check your connection, then try again.</p>
            <Button look="quiet" onClick={() => links.refetch()}>
              Try again
            </Button>
          </div>
        )}
        {links.data?.length === 0 && (
          <div className="rounded-3xl bg-wash px-6 py-16 text-center">
            <h2 className="text-2xl font-light">You have not shared anything</h2>
            <p className="mt-2 text-soft">
              Open a document in your{' '}
              <Link to="/vault" className="underline underline-offset-4">
                vault
              </Link>{' '}
              and choose Create link.
            </p>
          </div>
        )}
        {active.length > 0 && <LinkGroup title="Active" links={active} />}
        {ended.length > 0 && <LinkGroup title="Ended" links={ended} />}
      </main>
    </>
  );
}

function LinkGroup({ title, links }: { title: string; links: ShareLink[] }) {
  return (
    <section>
      <h2 className="text-xl font-medium">{title}</h2>
      <ul>
        {links.map((link) => (
          <LinkRow
            key={link.id}
            link={link}
            title={
              <Link to={`/documents/${link.document.id}`} className="underline-offset-4 hover:underline">
                {link.document.name}
              </Link>
            }
          />
        ))}
      </ul>
    </section>
  );
}
