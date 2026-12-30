import type { ReactNode } from 'react';
import type { Category } from '../../lib/api';

/**
 * Every icon has two tones of one colour: the main shape, and a lighter one behind it.
 * All of them are drawn on a 24 by 24 grid with rounded corners.
 */
const back = { opacity: 0.38 };
const stroke = { fill: 'none', stroke: 'currentColor', strokeWidth: 2.6, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;

export const CATEGORY_ICONS: Record<Category, ReactNode> = {
  MARKSHEET: (
    <>
      <path {...back} d="M6.500 13h11v7.700a1.200 1.200 0 0 1-1.850 1L12 19.400l-3.650 2.300a1.200 1.200 0 0 1-1.850-1z" />
      <path
        fillRule="evenodd"
        d="M12 1.500a8 8 0 1 1 0 16 8 8 0 0 1 0-16zm0 3.300L10.600 7.700l-3.100.4 2.250 2.200-.55 3.100L12 11.900l2.800 1.500-.55-3.100 2.250-2.200-3.100-.4z"
      />
    </>
  ),
  BILL: (
    <>
      <circle {...back} cx="17" cy="15.500" r="5.500" />
      <path
        fillRule="evenodd"
        d="M3 4.500A2.500 2.500 0 0 1 5.500 2h8A2.500 2.500 0 0 1 16 4.500V21a1 1 0 0 1-1.600.8l-1.800-1.350a1 1 0 0 0-1.200 0l-1.300 1a1 1 0 0 1-1.200 0l-1.300-1a1 1 0 0 0-1.200 0L4.600 21.800A1 1 0 0 1 3 21zM7 6.500a1.200 1.200 0 0 0 0 2.400h5a1.200 1.200 0 0 0 0-2.400zM7 11.500a1.200 1.200 0 0 0 0 2.400h2.500a1.200 1.200 0 0 0 0-2.400z"
      />
    </>
  ),
  INSURANCE: (
    <>
      <path {...back} d="M10.700 11.500h2.600V18a4 4 0 0 1-8 0 1.300 1.300 0 0 1 2.600 0 1.400 1.400 0 0 0 2.800 0z" />
      <path d="M12 1.800a1.200 1.200 0 0 1 1.200 1.200v.35A9.500 9.500 0 0 1 21.500 12c.1 1-1 1.500-1.700.9a3.200 3.200 0 0 0-4.300.2.900.9 0 0 1-1.300 0 3.200 3.200 0 0 0-4.400 0 .9.9 0 0 1-1.300 0 3.200 3.200 0 0 0-4.300-.2c-.700.600-1.800.100-1.700-.9a9.500 9.500 0 0 1 8.300-8.650V3A1.200 1.200 0 0 1 12 1.800z" />
    </>
  ),
  RENT: (
    <>
      <path {...back} d="M11.500 11l2-2 7.700 7.700a2 2 0 0 1 .6 1.400V20a2 2 0 0 1-2 2h-1.600a1 1 0 0 1-1-1v-1.500h-1.700a1 1 0 0 1-1-1v-1.700h-1.300z" />
      <path fillRule="evenodd" d="M8.700 2a6.700 6.700 0 1 1 0 13.400A6.700 6.700 0 0 1 8.700 2zM7 4.700a2.300 2.300 0 1 0 0 4.600 2.300 2.300 0 0 0 0-4.600z" />
    </>
  ),
  OTHER: (
    <>
      <path {...back} d="M2 6.500A3 3 0 0 1 5 3.500h3.700a3 3 0 0 1 2.200 1l1.200 1.300H19a3 3 0 0 1 3 3V12H2z" />
      <path d="M2 10.500h20V18a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z" />
    </>
  ),
};

const ICONS = {
  home: (
    <>
      <path {...back} d="M4.500 11h15v7.500a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3z" />
      <path d="M10.400 2.900a2.500 2.500 0 0 1 3.200 0l7.900 6.700a1.600 1.600 0 0 1-1 2.800h-17a1.600 1.600 0 0 1-1-2.800z" />
      <path d="M9.700 21.500V17a2.300 2.300 0 0 1 4.600 0v4.500z" />
    </>
  ),
  trunk: (
    <>
      <path {...back} d="M2.500 11V9a5.500 5.500 0 0 1 5.500-5.500h8A5.500 5.500 0 0 1 21.500 9v2z" />
      <path d="M2.500 12.500h7.300v1.700a2.200 2.200 0 0 0 4.400 0v-1.700h7.300v5a3.500 3.500 0 0 1-3.500 3.500H6a3.500 3.500 0 0 1-3.500-3.500z" />
    </>
  ),
  boat: (
    <>
      <path {...back} d="M11 2.900a1.200 1.200 0 0 1 2 0l6 9.400L12 14l-7-1.700z" />
      <path d="M2.900 12.300L12 15.400l9.100-3.100a.9.9 0 0 1 1.050 1.300l-3.500 6.200A2.500 2.500 0 0 1 16.500 21h-9a2.500 2.500 0 0 1-2.150-1.200l-3.500-6.200a.9.9 0 0 1 1.050-1.300z" />
    </>
  ),
  settings: (
    <>
      <path {...back} d="M3.600 5.700h16.800a1.500 1.500 0 0 1 0 3H3.600a1.500 1.500 0 0 1 0-3zM3.600 15.300h16.800a1.500 1.500 0 0 1 0 3H3.600a1.500 1.500 0 0 1 0-3z" />
      <circle cx="8.500" cy="7.200" r="3.700" />
      <circle cx="15.500" cy="16.800" r="3.700" />
    </>
  ),
  search: (
    <>
      <circle {...back} cx="10.500" cy="10.500" r="6.500" />
      <circle {...stroke} cx="10.500" cy="10.500" r="7" />
      <path {...stroke} d="M16 16l5 5" />
    </>
  ),
  download: (
    <>
      <path {...back} d="M3 15a1.500 1.500 0 0 1 3 0v2.500a1 1 0 0 0 1 1h10a1 1 0 0 0 1-1V15a1.500 1.500 0 0 1 3 0v3a3.500 3.500 0 0 1-3.500 3.500h-11A3.500 3.500 0 0 1 3 18z" />
      <path d="M10.600 3.400a1.400 1.400 0 0 1 2.800 0V9h2.700a1 1 0 0 1 .7 1.700l-4.100 4.200a1 1 0 0 1-1.400 0l-4.100-4.200A1 1 0 0 1 7.900 9h2.700z" />
    </>
  ),
  copy: (
    <>
      <rect {...back} x="8" y="2" width="14" height="14" rx="4" />
      <rect x="2" y="8" width="14" height="14" rx="4" />
    </>
  ),
  clock: (
    <>
      <circle {...back} cx="12" cy="12" r="10" />
      <path {...stroke} d="M12 6.500V12l3.500 2.300" />
    </>
  ),
  lock: (
    <>
      <path {...back} fillRule="evenodd" d="M6 11V8a6 6 0 0 1 12 0v3h-3V8a3 3 0 0 0-6 0v3z" />
      <path fillRule="evenodd" d="M7 10h10a3.500 3.500 0 0 1 3.500 3.500v5A3.500 3.500 0 0 1 17 22H7a3.500 3.500 0 0 1-3.500-3.500v-5A3.500 3.500 0 0 1 7 10zm5 3.700a1.800 1.800 0 0 0-1 3.300v1.200a1 1 0 0 0 2 0V17a1.800 1.800 0 0 0-1-3.300z" />
    </>
  ),
  trash: (
    <>
      <path {...back} d="M5 8.500h14l-.9 10.300A3.500 3.500 0 0 1 14.600 22H9.400a3.500 3.500 0 0 1-3.500-3.200z" />
      <path d="M9 3.500A1.500 1.500 0 0 1 10.500 2h3A1.500 1.500 0 0 1 15 3.500V4h4.500a1.500 1.500 0 0 1 0 3h-15a1.500 1.500 0 0 1 0-3H9z" />
    </>
  ),
  edit: (
    <>
      <path {...back} d="M4.500 18.500h15a1.500 1.500 0 0 1 0 3h-15a1.500 1.500 0 0 1 0-3z" />
      <path d="M14.300 3.600a2.600 2.600 0 0 1 3.700 0l1.400 1.400a2.600 2.600 0 0 1 0 3.700l-7.200 7.200a2 2 0 0 1-1.100.55l-3.500.5a1 1 0 0 1-1.100-1.100l.5-3.500a2 2 0 0 1 .55-1.150z" />
    </>
  ),
  history: (
    <>
      <rect {...back} x="3" y="2" width="18" height="20" rx="4" />
      <circle cx="7.800" cy="8" r="1.700" />
      <rect x="11" y="6.700" width="7" height="2.600" rx="1.300" />
      <circle cx="7.800" cy="15" r="1.700" />
      <rect x="11" y="13.700" width="7" height="2.600" rx="1.300" />
    </>
  ),
  alert: (
    <>
      <path {...back} d="M9.400 3.500a3 3 0 0 1 5.200 0l7.200 12.900a3 3 0 0 1-2.600 4.500H4.800a3 3 0 0 1-2.600-4.500z" />
      <path {...stroke} d="M12 8.500v4.200" />
      <circle cx="12" cy="17" r="1.600" />
    </>
  ),
  grid: (
    <>
      <rect x="3" y="3" width="8" height="10" rx="2.500" />
      <rect {...back} x="13" y="3" width="8" height="6" rx="2.500" />
      <rect {...back} x="3" y="15" width="8" height="6" rx="2.500" />
      <rect x="13" y="11" width="8" height="10" rx="2.500" />
    </>
  ),
  list: (
    <>
      <rect x="3" y="4" width="5" height="5" rx="1.800" />
      <rect {...back} x="10" y="4.500" width="11" height="4" rx="2" />
      <rect x="3" y="14" width="5" height="5" rx="1.800" />
      <rect {...back} x="10" y="14.500" width="11" height="4" rx="2" />
    </>
  ),
  open: (
    <>
      <path {...back} d="M6.500 5H10a1.500 1.500 0 0 1 0 3H7a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3a1.500 1.500 0 0 1 3 0v3.500A3.500 3.500 0 0 1 15.500 21h-9A3.500 3.500 0 0 1 3 17.500v-9A3.500 3.500 0 0 1 6.500 5z" />
      <path {...stroke} d="M14 3.500h6.500V10M20 4l-8.500 8.500" />
    </>
  ),
  play: <path d="M7 4.700a2 2 0 0 1 3-1.700l10 6.300a2 2 0 0 1 0 3.400L10 19a2 2 0 0 1-3-1.700z" transform="translate(-1 1)" />,
  pause: <path d="M7 4h1.500A1.500 1.500 0 0 1 10 5.500v13A1.500 1.500 0 0 1 8.500 20H7a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 7 4zM15.500 4H17a1.500 1.500 0 0 1 1.500 1.500v13A1.500 1.500 0 0 1 17 20h-1.500a1.500 1.500 0 0 1-1.500-1.500v-13A1.500 1.500 0 0 1 15.500 4z" />,
  plus: <path {...stroke} strokeWidth={3} d="M12 5v14M5 12h14" />,
  minus: <path {...stroke} strokeWidth={3} d="M5 12h14" />,
  check: <path {...stroke} strokeWidth={3} d="M5 12.500l4.700 4.700L19 7.500" />,
  close: <path {...stroke} strokeWidth={3} d="M6.500 6.500l11 11M17.500 6.500l-11 11" />,
  down: <path {...stroke} strokeWidth={3} d="M6 9.500l6 6 6-6" />,
};

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function Icon({ name, className = 'size-6' }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={`shrink-0 ${className}`}>
      {ICONS[name]}
    </svg>
  );
}

/** The icon of a category on its colour. */
export function CategoryBadge({ category, className = 'size-13' }: { category: Category; className?: string }) {
  return (
    <span
      data-category={category}
      className={`grid shrink-0 place-items-center rounded-paper bg-category text-category-ink ${className}`}
    >
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="size-[54%]">
        {CATEGORY_ICONS[category]}
      </svg>
    </span>
  );
}
