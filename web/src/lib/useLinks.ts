import { useQuery } from '@tanstack/react-query';
import { listLinks, type ShareLink } from './api';
import { useNow } from './useNow';

/**
 * The share links of one paper, or of all papers, split into open and ended. Open links come soonest first.
 * This only decides what is drawn. The server checks every link again when somebody uses it.
 */
export function useLinks(documentId?: string) {
  const now = useNow();
  const query = useQuery({
    queryKey: documentId ? ['links', documentId] : ['links'],
    queryFn: () => listLinks(documentId),
  });
  const isOpen = (link: ShareLink) => link.status === 'ACTIVE' && Date.parse(link.expiresAt) > now;

  return {
    query,
    now,
    /** undefined until the links are known, so nothing claims "Only you" too early. */
    open: query.data?.filter(isOpen).sort((a, b) => Date.parse(a.expiresAt) - Date.parse(b.expiresAt)),
    ended: query.data?.filter((link) => !isOpen(link)),
  };
}
