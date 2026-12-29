import { useQuery } from '@tanstack/react-query';
import { getLinkHistory, type AccessEvent } from '../lib/api';
import { formatDateTime } from '../lib/format';

const EVENT_TEXT: Record<AccessEvent['type'], string> = {
  OPENED: 'Link opened',
  DOWNLOADED: 'File downloaded',
  WRONG_PASSWORD: 'Wrong password entered',
};

export function LinkHistory({ linkId }: { linkId: string }) {
  const history = useQuery({
    queryKey: ['links', linkId, 'history'],
    queryFn: () => getLinkHistory(linkId),
  });

  if (history.isPending) {
    return <p role="status">Loading history…</p>;
  }
  if (history.isError) {
    return <p role="alert">The history could not be loaded. Hide it and try again.</p>;
  }
  if (history.data.length === 0) {
    return <p className="text-soft">Nobody has opened this link yet.</p>;
  }
  return (
    <ul className="rounded-2xl bg-wash px-5 py-3">
      {history.data.map((event) => (
        <li key={event.id} className="flex flex-wrap justify-between gap-x-6 py-1.5">
          <span>
            <span className="font-medium">{EVENT_TEXT[event.type]}</span>, {event.device}
          </span>
          <span className="text-soft">{formatDateTime(event.createdAt)}</span>
        </li>
      ))}
    </ul>
  );
}
