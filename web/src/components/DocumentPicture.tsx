import { useQuery } from '@tanstack/react-query';
import { fileUrl, type VaultDocument } from '../lib/api';
import { drawPicture } from '../lib/picture';
import { Paper } from './art/Paper';
import { Icon } from './ui/Icon';
import { Skeleton } from './ui/surfaces';

/** The first page of a document as a clean picture, on a quiet table. */
export function DocumentPicture({ document }: { document: VaultDocument }) {
  const picture = useQuery({
    queryKey: ['picture', document.id, 'large'],
    queryFn: () => drawPicture(document, 1400),
    staleTime: Infinity, // a stored file never changes
    retry: false,
  });
  const pages = picture.data?.pages ?? 1;

  return (
    <section aria-label="Preview" className="min-w-0">
      <div className="grid place-items-center rounded-card bg-wash p-5 sm:p-10">
        {picture.isPending && (
          <Skeleton className="aspect-[1/1.414] h-[40dvh] max-w-full rounded-paper bg-panel md:h-auto md:w-full" />
        )}
        {picture.isError && (
          <div className="grid justify-items-center gap-5 py-12 text-center">
            <Paper category={document.category} className="w-36" />
            <p className="max-w-[30ch]">There is no picture of this file, but you can still open it.</p>
          </div>
        )}
        {picture.data && (
          <img
            src={picture.data.src}
            width={picture.data.width}
            height={picture.data.height}
            alt={`First page of ${document.name}`}
            className="h-auto max-h-[40dvh] w-auto max-w-full rounded-paper border border-line md:max-h-none"
          />
        )}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-6 px-1">
        <p className="text-soft">{pages > 1 && `Page 1 of ${pages}`}</p>
        <a
          href={fileUrl(document.id)}
          target="_blank"
          rel="noreferrer"
          className="flex min-h-11 items-center gap-2 font-semibold text-teal underline-offset-4 hover:underline"
        >
          Open the whole file
          <Icon name="open" className="size-5" />
        </a>
      </div>
    </section>
  );
}
