import { useQuery } from '@tanstack/react-query';
import { getDocument, type Category } from './api';

/**
 * The category of a shared document. The server's list of links has only the document's name, so this asks for the
 * document itself. It uses the same saved answer as the Document page, and links to one paper share it too.
 */
export function useCategory(documentId: string): Category | undefined {
  const document = useQuery({ queryKey: ['document', documentId], queryFn: () => getDocument(documentId), retry: false });
  return document.data?.category;
}
