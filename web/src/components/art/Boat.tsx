type Props = { className?: string; folded?: 'white' | 'category' };

/**
 * A paper boat. Inside an element with data-category it is folded from that category's paper.
 * It keeps its light colours in dark mode, so it stays bright on dark water.
 */
export function Boat({ className = '', folded = 'white' }: Props) {
  const [light, middle, shade] =
    folded === 'white'
      ? ['fill-white stroke-white', 'fill-[#dcebe8] stroke-[#dcebe8]', 'fill-[#b5d3ce] stroke-[#b5d3ce]']
      : [
          'fill-category stroke-category',
          'fill-[color-mix(in_srgb,var(--category-ink)_28%,var(--category))] stroke-[color-mix(in_srgb,var(--category-ink)_28%,var(--category))]',
          'fill-[color-mix(in_srgb,var(--category-ink)_52%,var(--category))] stroke-[color-mix(in_srgb,var(--category-ink)_52%,var(--category))]',
        ];

  return (
    <svg viewBox="0 0 160 104" aria-hidden="true" className={`scheme-light ${className}`} strokeWidth="5" strokeLinejoin="round">
      <path className={middle} d="M80 8 48 60l32 18z" />
      <path className={shade} d="M80 8l32 52-32 18z" />
      <path className={light} d="M6 42l74 27v29H42z" />
      <path className={middle} d="M154 42L80 69v29h38z" />
    </svg>
  );
}
