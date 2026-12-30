import type { Category } from '../../lib/api';
import { Paper } from './Paper';

type Place = { x: number; y: number; turn: number };

// Where the papers stand in the open trunk, from the back to the front, for one to four papers.
const PLACES: Place[][] = [
  [{ x: 122, y: 8, turn: 5 }],
  [
    { x: 76, y: 14, turn: -8 },
    { x: 168, y: 8, turn: 7 },
  ],
  [
    { x: 42, y: 24, turn: -11 },
    { x: 200, y: 22, turn: 11 },
    { x: 122, y: 2, turn: -2 },
  ],
  [
    { x: 34, y: 24, turn: -13 },
    { x: 214, y: 20, turn: 12 },
    { x: 92, y: 0, turn: -4 },
    { x: 156, y: 12, turn: 5 },
  ],
];

/**
 * The sandook: a painted family trunk with brass bands. It is open when it holds papers.
 * Its papers keep their light colours in dark mode too, because the trunk itself does not change.
 */
export function Trunk({ papers = [], className = '' }: { papers?: Category[]; className?: string }) {
  const open = papers.length > 0;

  return (
    <svg viewBox={open ? '0 0 340 300' : '0 98 340 202'} aria-hidden="true" className={`scheme-light ${className}`}>
      {open ? (
        <>
          {/* The lid leans back behind the papers, so we see its lining. */}
          <path className="fill-[#1f9089]" d="M22 172v-52a34 34 0 0 1 34-34h228a34 34 0 0 1 34 34v52z" />
          <path className="fill-[#0e5f5c]" d="M36 172v-48a24 24 0 0 1 24-24h220a24 24 0 0 1 24 24v48z" />
          <path className="fill-brass" d="M78 86h20v14H78zM242 86h20v14h-20z" />
        </>
      ) : (
        <>
          <path className="fill-[#1f9089]" d="M26 182v-26a54 54 0 0 1 54-54h180a54 54 0 0 1 54 54v26z" />
          <path className="fill-brass" d="M78 102h20v80H78zM242 102h20v80h-20z" />
        </>
      )}
      {papers.slice(0, 4).map((category, index, shown) => {
        const { x, y, turn } = PLACES[shown.length - 1][index];
        return (
          <g key={category} transform={`rotate(${turn} ${x + 48} ${y + 150})`}>
            <svg x={x} y={y} width="96" height="160">
              <Paper category={category} />
            </svg>
          </g>
        );
      })}
      <path className="fill-[#0a4a48]" d="M50 276h40v12a10 10 0 0 1-10 10H60a10 10 0 0 1-10-10zM250 276h40v12a10 10 0 0 1-10 10h-20a10 10 0 0 1-10-10z" />
      <path className="fill-[#17807a]" d="M20 172h300v82a28 28 0 0 1-28 28H48a28 28 0 0 1-28-28z" />
      <path className="fill-[#25a098]" d="M10 170a12 12 0 0 1 12-12h296a12 12 0 0 1 12 12v8a12 12 0 0 1-12 12H22a12 12 0 0 1-12-12z" />
      <path className="fill-brass" d="M78 158h20v124H78zM242 158h20v124h-20z" />
      {/* Painted flowers, as on real family trunks */}
      <Flower x={49} y={236} />
      <Flower x={291} y={236} />
      <rect className="fill-brass" x="143" y="162" width="54" height="56" rx="17" />
      <path className="fill-[#0a4a48]" d="M170 177a9 9 0 0 1 4.500 16.800v8.200a4.500 4.500 0 0 1-9 0v-8.200A9 9 0 0 1 170 177z" />
    </svg>
  );
}

function Flower({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path
        className="fill-[#ffe0e6]"
        d="M0-2C-7-7-6-15 0-15S7-7 0-2zM2 0C7-7 15-6 15 0S7 7 2 0zM0 2C7 7 6 15 0 15S-7 7 0 2zM-2 0C-7 7-15 6-15 0S-7-7-2 0z"
      />
      <circle className="fill-brass" r="4" />
    </g>
  );
}
