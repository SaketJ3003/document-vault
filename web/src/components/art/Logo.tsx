/** The mark is a trunk that is also a boat: a sail stands on it. It takes the colour of the text. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={className} fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round">
      <path opacity="0.75" d="M30.500 7v23H15.500z" />
      <path opacity="0.45" d="M34.500 7v23h14z" />
      <path d="M7 36h50l-3.200 15a8 8 0 0 1-7.800 6.300H18a8 8 0 0 1-7.800-6.300z" />
      <rect className="fill-brass stroke-none" x="26.500" y="34.500" width="11" height="13" rx="4" />
    </svg>
  );
}

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5 text-xl font-semibold tracking-tight">
      <LogoMark className="size-8" />
      Sandook
    </span>
  );
}
