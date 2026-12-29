import { formatBytes } from '../lib/format';

/** Storage shown as water in a tank: the fuller the tank, the less space is left. */
export function StorageTank({ used, limit }: { used: number; limit: number }) {
  const percent = Math.min(100, (used / limit) * 100);

  return (
    <div className="relative h-44 overflow-hidden rounded-3xl bg-wash p-5">
      {used > 0 && (
        <div className="absolute inset-x-0 bottom-0 bg-water" style={{ height: `${percent}%` }}>
          <svg
            viewBox="0 0 300 12"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="absolute -top-2 h-2.5 w-full fill-water"
          >
            <path d="M0 8Q40 -2 80 6T160 6T240 6T300 4V12H0Z" />
          </svg>
        </div>
      )}
      <p className="relative text-3xl font-light">{formatBytes(used)}</p>
      <p className="relative">used of {formatBytes(limit)}</p>
    </div>
  );
}
