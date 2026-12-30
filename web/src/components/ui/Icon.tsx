const PATHS = {
  alert: 'M12 7v6M12 17v.01M12 2.500a9.500 9.500 0 1 0 0 19 9.500 9.500 0 0 0 0-19z',
  check: 'M4.500 12.500l5 5 10-11',
  close: 'M5 5l14 14M19 5L5 19',
  down: 'M6 9l6 6 6-6',
  lock: 'M8 11V7.500a4 4 0 0 1 8 0V11M5.500 11h13v9.500h-13z',
  minus: 'M5 12h14',
  plus: 'M12 5v14M5 12h14',
};
export type IconName = keyof typeof PATHS;

/** Simple line drawings on a 24 by 24 grid, in the colour of the text. */
export function Icon({ name, className = 'size-5' }: { name: IconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.4"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
