import { useState } from 'react';
import { getTheme, saveTheme, type Theme } from '../lib/theme';

const LIGHT = { page: '#d5defa', back: '#8fa3e0', front: '#b7c6f3' };
const DARK = { page: '#0d1330', back: '#222d62', front: '#33427f' };

/** left and right are the colours behind the two small folders of the picture. */
const OPTIONS = [
  { value: 'system', label: 'Same as device', left: LIGHT, right: DARK },
  { value: 'light', label: 'Light', left: LIGHT, right: LIGHT },
  { value: 'dark', label: 'Dark', left: DARK, right: DARK },
] as const;

export function ThemeChoice() {
  const [theme, setTheme] = useState(getTheme);

  function choose(next: Theme) {
    saveTheme(next);
    setTheme(next);
  }

  return (
    <fieldset>
      <legend className="sr-only">Theme</legend>
      <div className="grid max-w-md grid-cols-3 gap-3">
        {OPTIONS.map(({ value, label, left, right }) => (
          <label key={value} className="relative cursor-pointer">
            <input type="radio" name="theme" checked={theme === value} onChange={() => choose(value)} className="peer sr-only" />
            {/* The ring is orange in the design too: it frames a picture of the two folder colours. */}
            <span className="block overflow-hidden rounded-xl border-3 border-transparent outline-ink peer-checked:border-[#ff8b3d] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3">
              <svg viewBox="0 0 180 112" aria-hidden="true" className="block w-full rounded-[9px] border border-line">
                <path fill={left.page} d="M0 0h180v112H0z" />
                <path fill={right.page} d="M90 0h90v112H90z" />
                <SmallFolder x={20} back="#dd681f" front="#ff8b3d" />
                <SmallFolder x={98} back={right.back} front={right.front} />
              </svg>
            </span>
            <span className="block px-1 pt-1.5 text-sm font-semibold">{label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function SmallFolder({ x, back, front }: { x: number; back: string; front: string }) {
  return (
    <g transform={`translate(${x} 32)`}>
      <path fill={back} d="M0 6a6 6 0 0 1 6-6h20l6 8h24a6 6 0 0 1 6 6v36a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" />
      <path fill={front} d="M0 24h62v26a6 6 0 0 1-6 6H6a6 6 0 0 1-6-6z" />
    </g>
  );
}
