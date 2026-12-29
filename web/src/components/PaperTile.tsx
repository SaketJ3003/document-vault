import { useQuery } from '@tanstack/react-query';
import type { VaultDocument } from '../lib/api';
import { drawPicture } from '../lib/picture';
import { useSeen } from '../lib/useSeen';
import { Paper } from './art/Paper';

/**
 * A tile in the colour of the category with the real first page standing in it. The page is never cut at the
 * sides; only its lower end may be hidden. Until it is drawn, or when it cannot be, a drawn paper stands there.
 */
export function PaperTile({ document }: { document: VaultDocument }) {
  const { element, seen } = useSeen<HTMLDivElement>();
  const picture = useQuery({
    queryKey: ['picture', document.id, 'small'],
    queryFn: () => drawPicture(document, 480),
    enabled: seen,
    staleTime: Infinity, // a stored file never changes
    retry: false,
  });

  return (
    <div
      ref={element}
      data-category={document.category}
      className="relative aspect-[5/6] overflow-hidden rounded-card bg-category"
    >
      <div className="absolute inset-x-[13%] top-[13%] transition duration-200 ease-out group-hover:-translate-y-1.5">
        {picture.data ? (
          <img src={picture.data.src} alt="" className="w-full rounded-[10px]" />
        ) : (
          <div className={`mx-auto w-3/5 pt-[12%] ${picture.isError ? '' : 'opacity-50'}`}>
            <Paper category={document.category} className="w-full brightness-[0.97] dark:brightness-125" />
          </div>
        )}
      </div>
    </div>
  );
}
