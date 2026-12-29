import { formatBytes } from '../lib/format';

/** How full the trunk is, in one line. */
export function StorageLine({ used, limit }: { used: number; limit: number }) {
  const percent = Math.min(100, (used / limit) * 100);

  return (
    <section aria-label="Storage" className="flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-line pt-7">
      <p>
        <span className="font-semibold">{formatBytes(used)}</span> of {formatBytes(limit)} used
      </p>
      <div aria-hidden="true" className="h-2.5 min-w-40 flex-1 overflow-hidden rounded-full bg-wash">
        <div className={`h-full rounded-full bg-teal ${used > 0 ? 'min-w-2.5' : ''}`} style={{ width: `${percent}%` }} />
      </div>
    </section>
  );
}
