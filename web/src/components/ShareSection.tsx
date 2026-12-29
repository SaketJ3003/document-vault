import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { listLinks } from '../lib/api';
import { formatDateTime } from '../lib/format';
import { Button } from './Button';
import { LinkRow } from './LinkRow';
import { NewLinkDialog } from './NewLinkDialog';

/** The share links of one document, on the document page. */
export function ShareSection({ documentId }: { documentId: string }) {
  const [creating, setCreating] = useState(false);
  const links = useQuery({
    queryKey: ['links', documentId],
    queryFn: () => listLinks(documentId),
  });

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-medium">Share links</h2>
        <Button onClick={() => setCreating(true)}>Create link</Button>
      </div>
      {links.isPending && <p role="status">Loading links…</p>}
      {links.isError && <p role="alert">The links could not be loaded. Reload to try again.</p>}
      {links.data?.length === 0 && (
        <p className="mt-3 text-soft">Nobody else can open this document. Create a link to share it.</p>
      )}
      <ul>
        {links.data?.map((link) => (
          <LinkRow key={link.id} link={link} title={`Created ${formatDateTime(link.createdAt)}`} />
        ))}
      </ul>
      {creating && <NewLinkDialog documentId={documentId} onClose={() => setCreating(false)} />}
    </section>
  );
}
