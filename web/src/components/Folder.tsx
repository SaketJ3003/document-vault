import type { ReactNode } from 'react';

type Props = {
  /** Orange when a link is open right now, blue when the paper is private. */
  live: boolean;
  /** What stands behind the front, usually the paper. */
  back?: ReactNode;
  tab?: string;
  className?: string;
  front?: string;
  children?: ReactNode;
};

const colour = 'transition-colors duration-350';

/** A folder: a tab, the back, and the front that covers the lower part. The front grows with what is in it. */
export function Folder({ live, back, tab = 'w-[42%]', className = '', front = 'p-4', children }: Props) {
  return (
    <div className={`flex flex-col ${live ? 'live' : 'shut'} ${className}`}>
      <div aria-hidden="true" className={`h-4 shrink-0 rounded-t-[11px] bg-back ${colour} ${tab}`} />
      <div className={`-mt-px shrink-0 rounded-tr-[11px] bg-back pb-3 ${colour}`}>{back ?? <div className="h-2.5" />}</div>
      <div className={`relative -mt-3 flex-1 rounded-t-[11px] rounded-b-[14px] bg-front ${colour} ${front}`}>{children}</div>
    </div>
  );
}

/** The folder as a small drawing, for lists and messages. */
export function FolderIcon({ live = false, className = 'w-6' }: { live?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 34 28" aria-hidden="true" className={`shrink-0 ${live ? 'live' : 'shut'} ${className}`}>
      <path className="fill-back" d="M0 3a3 3 0 0 1 3-3h10l3.500 4H31a3 3 0 0 1 3 3v18H0z" />
      <path className="fill-front" d="M0 11h34v14a3 3 0 0 1-3 3H3a3 3 0 0 1-3-3z" />
    </svg>
  );
}

/** An empty blue folder that holds the place of one that is still loading. */
export function FolderShape({ className = '' }: { className?: string }) {
  return <Folder live={false} className={className} back={<div className="h-14" />} />;
}
