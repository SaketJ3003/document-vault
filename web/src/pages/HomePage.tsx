import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router';
import { DocumentGallery } from '../components/DocumentGallery';
import { PageHeader } from '../components/Layout';
import { StorageTank } from '../components/StorageTank';
import { listDocuments } from '../lib/api';
import { useMe } from '../lib/useMe';

export function HomePage() {
  const { data: me } = useMe();
  const recent = useQuery({
    queryKey: ['documents', 'page=1'],
    queryFn: () => listDocuments(new URLSearchParams({ page: '1' })),
  });

  if (!me) {
    return null; // Layout has already sent visitors without a session to the login page
  }

  return (
    <>
      <PageHeader title={`Welcome, ${me.name.split(' ')[0]}`}>
        <Link
          to="/vault"
          className="flex min-h-12 items-center rounded-full bg-coral px-6 font-semibold text-coral-ink hover:brightness-105"
        >
          Open vault
        </Link>
      </PageHeader>
      <main className="mx-auto grid max-w-6xl gap-12 px-5 py-10 sm:px-8 md:grid-cols-[1.6fr_1fr]">
        <section className="min-w-0">
          <h2 className="mb-4 text-xl font-medium">Recent files</h2>
          {recent.isPending && <p role="status">Loading…</p>}
          {recent.isError && <p role="alert">Recent files could not be loaded. Reload to try again.</p>}
          {recent.data?.total === 0 && (
            <p className="text-soft">No documents yet. Open the vault to upload your first one.</p>
          )}
          {recent.data && <DocumentGallery documents={recent.data.items.slice(0, 3)} />}
        </section>
        <section>
          <h2 className="mb-4 text-xl font-medium">Storage</h2>
          <StorageTank used={me.storageUsedBytes} limit={me.storageLimitBytes} />
        </section>
      </main>
    </>
  );
}
