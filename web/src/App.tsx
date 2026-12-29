import { useEffect, useState } from 'react';
import { getHealth } from './lib/api';

export function App() {
  const [message, setMessage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    getHealth()
      .then((health) => setMessage(health.message))
      .catch(() => setFailed(true));
  }, []);

  return (
    <main className="mx-auto flex min-h-dvh max-w-xl flex-col justify-center gap-3 px-6">
      <h1 className="text-3xl font-semibold">Document Vault</h1>
      {failed ? (
        <p role="alert">Could not reach the server. Check that it is running, then reload.</p>
      ) : (
        <p role="status">{message ?? 'Contacting the server…'}</p>
      )}
    </main>
  );
}
