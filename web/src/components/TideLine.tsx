import { useState } from 'react';
import type { Category } from '../lib/api';
import { Boat } from './art/Boat';

const HOUR = 60 * 60 * 1000;

type Props = {
  createdAt: string;
  expiresAt: string;
  downloadsLeft: number;
  maxDownloads: number;
  /** The boat is folded from the paper of this category. Without one, the paper is plain. */
  category?: Category;
};

/**
 * The water under a shared paper. It drains by time or by downloads, whichever is closer to the end,
 * and turns coral when the link is about to end.
 */
export function TideLine({ createdAt, expiresAt, downloadsLeft, maxDownloads, category }: Props) {
  const [now] = useState(() => Date.now()); // read the clock once, when the line first appears
  const start = new Date(createdAt).getTime();
  const end = new Date(expiresAt).getTime();
  const timeLeft = (end - now) / (end - start);
  const left = Math.max(0, Math.min(1, timeLeft, downloadsLeft / maxDownloads));
  const almostOver = left <= 0.25 || end - now < HOUR;

  // The words next to the line say the same thing, so screen readers can skip it.
  return (
    <div aria-hidden="true" className="relative pt-5">
      <div className="h-2.5 overflow-hidden rounded-full bg-wash">
        <div
          className={`h-full rounded-full ${almostOver ? 'bg-coral' : 'bg-teal'}`}
          // The water always ends under the middle of the boat.
          style={{ width: left > 0 ? `calc(1.125rem + (100% - 2.25rem) * ${left})` : 0 }}
        />
      </div>
      {left > 0 && (
        <div
          data-category={category}
          className="absolute top-0 w-9 not-data-category:[--category-ink:var(--color-teal)] not-data-category:[--category:var(--color-wash)]"
          style={{ left: `calc((100% - 2.25rem) * ${left})` }}
        >
          <Boat folded="category" className="w-full" />
        </div>
      )}
    </div>
  );
}
