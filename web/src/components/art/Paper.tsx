import type { Category } from '../../lib/api';
import { CATEGORY_ICONS } from '../ui/Icon';

/** A drawn paper in the colour of its category. */
export function Paper({ category, className }: { category: Category; className?: string }) {
  return (
    <svg viewBox="0 0 130 164" data-category={category} aria-hidden="true" className={className}>
      <path className="fill-category" d="M16 0h74l40 40v108a16 16 0 0 1-16 16H16a16 16 0 0 1-16-16V16A16 16 0 0 1 16 0z" />
      <path
        className="fill-[color-mix(in_srgb,var(--category-ink)_30%,var(--category))]"
        d="M90 0l40 40h-28a12 12 0 0 1-12-12z"
      />
      <svg x="20" y="34" width="50" height="50" viewBox="0 0 24 24" className="fill-current text-category-ink">
        {CATEGORY_ICONS[category]}
      </svg>
      <g className="fill-category-ink" opacity="0.3">
        <rect x="22" y="104" width="86" height="8" rx="4" />
        <rect x="22" y="122" width="58" height="8" rx="4" />
      </g>
    </svg>
  );
}
