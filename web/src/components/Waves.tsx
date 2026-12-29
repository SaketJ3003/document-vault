/** The water line at the bottom of a deep teal band. The parent needs "relative". */
export function Waves() {
  return (
    <svg
      viewBox="0 0 1200 90"
      preserveAspectRatio="none"
      aria-hidden="true"
      className="absolute inset-x-0 -bottom-px h-20 w-full"
    >
      <path
        className="fill-white/15"
        d="M0 34Q150 4 300 30T600 30T900 30T1200 26V90H0Z"
      />
      <path className="fill-water/50" d="M0 56Q200 26 400 52T800 52T1200 44V90H0Z" />
      <path className="fill-page" d="M0 76Q150 58 300 72T600 72T900 72T1200 66V90H0Z" />
    </svg>
  );
}
