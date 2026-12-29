import { PageHeader } from '../components/Layout';
import { StorageTank } from '../components/StorageTank';
import { useMe } from '../lib/useMe';

export function HomePage() {
  const { data: me } = useMe();
  if (!me) {
    return null; // Layout has already sent visitors without a session to the login page
  }

  return (
    <>
      <PageHeader title={`Welcome, ${me.name.split(' ')[0]}`} />
      <main className="mx-auto grid max-w-6xl gap-12 px-5 py-10 sm:px-8 md:grid-cols-[1.6fr_1fr]">
        <section>
          <h2 className="mb-4 text-xl font-medium">Recent files</h2>
          <p className="text-soft">No documents yet.</p>
        </section>
        <section>
          <h2 className="mb-4 text-xl font-medium">Storage</h2>
          <StorageTank used={me.storageUsedBytes} limit={me.storageLimitBytes} />
        </section>
      </main>
    </>
  );
}
