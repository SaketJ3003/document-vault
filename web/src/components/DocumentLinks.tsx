import { useQuery } from '@tanstack/react-query';
import { listLinks, type VaultDocument } from '../lib/api';
import { Boat } from './art/Boat';
import { Button } from './Button';
import { LinkCard } from './LinkCard';
import { Card, Notice, Skeleton } from './ui/surfaces';

/** The share links of one document. Links that still work come first. */
export function DocumentLinks({ document }: { document: VaultDocument }) {
  const links = useQuery({ queryKey: ['links', document.id], queryFn: () => listLinks(document.id) });
  const active = links.data?.filter((link) => link.status === 'ACTIVE') ?? [];
  const ended = links.data?.filter((link) => link.status !== 'ACTIVE') ?? [];

  return (
    <section aria-labelledby="links-title">
      <h2 id="links-title" className="mb-3 flex min-h-13 items-center text-[1.625rem] font-semibold tracking-tight">
        Share links
      </h2>
      {links.isPending && <Skeleton className="h-52 rounded-card" />}
      {links.isError && (
        <Notice
          kind="error"
          title="The links did not load"
          action={
            <Button look="quiet" onClick={() => links.refetch()}>
              Try again
            </Button>
          }
        >
          Check your connection, then try again.
        </Notice>
      )}
      {links.data?.length === 0 && (
        <Card className="flex items-center gap-5">
          <div data-category={document.category} className="w-20 shrink-0">
            <Boat folded="category" className="w-full" />
          </div>
          <p className="text-soft">Only you can open this paper. Share it, and its links appear here.</p>
        </Card>
      )}
      <ul className="grid gap-4">
        {[...active, ...ended].map((link) => (
          <LinkCard key={link.id} link={link} category={document.category} />
        ))}
      </ul>
    </section>
  );
}
