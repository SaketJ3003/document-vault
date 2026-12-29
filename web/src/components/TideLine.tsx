import { useState } from 'react';

type Props = {
  createdAt: string;
  expiresAt: string;
  downloadsLeft: number;
  maxDownloads: number;
};

/** A line that drains as the link runs out, by time or by downloads, whichever is closer to the end. */
export function TideLine({ createdAt, expiresAt, downloadsLeft, maxDownloads }: Props) {
  const [now] = useState(() => Date.now()); // read the clock once, when the line first appears
  const start = new Date(createdAt).getTime();
  const end = new Date(expiresAt).getTime();
  const timeLeft = (end - now) / (end - start);
  const left = Math.max(0, Math.min(1, timeLeft, downloadsLeft / maxDownloads));

  // The text next to the line says the same thing, so screen readers can skip it.
  return (
    <div aria-hidden="true" className="h-1.5 overflow-hidden rounded-full bg-wash">
      <div
        className={`h-full rounded-full ${left < 0.35 ? 'bg-coral' : 'bg-water'}`}
        style={{ width: `${left * 100}%` }}
      />
    </div>
  );
}
