import { useQuery } from '@tanstack/react-query';
import type { VaultDocument } from '../lib/api';
import { drawPicture } from '../lib/picture';
import { useSeen } from '../lib/useSeen';

type Props = {
  document?: VaultDocument;
  /** The paper is lifted out of the folder a little. */
  raised?: boolean;
  className?: string;
};

/** The paper that stands in a folder: its real first page, or its name and a few lines. */
export function PaperSheet({ document, raised = false, className = 'h-16' }: Props) {
  const { element, seen } = useSeen<HTMLDivElement>();
  const picture = useQuery({
    queryKey: ['picture', document?.id, 'small'],
    queryFn: () => drawPicture(document!, 600),
    enabled: seen && document !== undefined,
    staleTime: Infinity, // a stored file never changes
    retry: false,
  });

  return (
    <div ref={element} aria-hidden="true" className={`relative ${className}`}>
      <div
        className={`absolute inset-x-[7%] top-3 h-32 overflow-hidden bg-sheet text-sheet-ink transition-transform duration-300 ease-[cubic-bezier(.2,.9,.2,1)] ${raised ? '-translate-y-11' : ''}`}
      >
        {picture.data ? (
          <img src={picture.data.src} alt="" className="w-full" />
        ) : (
          <div className="px-4 pt-3">
            <p className="mb-3 truncate text-sm font-semibold">{document?.name}</p>
            <PaperLines />
          </div>
        )}
      </div>
    </div>
  );
}

/** Grey lines that stand for text nobody can read here. */
export function PaperLines() {
  return (
    <div className="grid gap-2.5">
      {['w-3/5', 'w-full', 'w-10/12', 'w-full', 'w-11/12', 'w-full', 'w-3/4'].map((width, index) => (
        <div key={index} className={`h-[3px] bg-sheet-line ${width}`} />
      ))}
    </div>
  );
}
