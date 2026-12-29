import type { ReactNode } from 'react';
import { fileUrl, type Category, type VaultDocument } from '../lib/api';

/** A small picture of the document: the real image, or a drawn page that shows its category. */
export function DocumentSheet({ document }: { document: VaultDocument }) {
  if (document.mimeType.startsWith('image/')) {
    return (
      <div className="aspect-[13/15] w-full overflow-hidden rounded-2xl bg-wash p-[10%]">
        <img src={fileUrl(document.id)} alt="" loading="lazy" className="size-full object-cover" />
      </div>
    );
  }
  return (
    <svg viewBox="0 0 130 150" aria-hidden="true" className="w-full rounded-2xl bg-wash">
      <path className="fill-white" d="M14 18h78l24 24v108H14z" />
      <path className="fill-[#cfe6e1]" d="M92 18l24 24H92z" />
      {DRAWINGS[document.category]}
    </svg>
  );
}

const lines = 'stroke-[#9fc4be] stroke-[5]';

const DRAWINGS: Record<Category, ReactNode> = {
  RENT: (
    <>
      <path className="fill-[#0b5d5b]" d="M42 62l23-20 23 20v26H42z" />
      <path className="fill-white" d="M59 88V72h12v16" />
      <path className={lines} d="M26 108h78M26 122h46" />
    </>
  ),
  MARKSHEET: (
    <>
      <circle className="fill-[#7cc4bb]" cx="65" cy="44" r="14" />
      <path className={lines} d="M26 76h52M26 90h52M26 104h52" />
      <path className="stroke-[#0b5d5b] stroke-[5]" d="M92 76h12M92 90h12M92 104h12" />
    </>
  ),
  BILL: (
    <>
      <path className={lines} d="M26 44h50M26 58h78M26 72h78M26 86h34" />
      <rect className="fill-coral" x="68" y="104" width="36" height="18" rx="4" />
    </>
  ),
  INSURANCE: (
    <>
      <path className="fill-[#7cc4bb]" d="M65 36l28 10v20c0 18-12 28-28 34-16-6-28-16-28-34V46z" />
      <path className="stroke-[#0b5d5b] stroke-[7]" d="M65 54v26M52 67h26" />
      <path className={lines} d="M26 118h78" />
    </>
  ),
  OTHER: <path className={lines} d="M26 50h50M26 66h78M26 82h78M26 98h78M26 114h40" />,
};
