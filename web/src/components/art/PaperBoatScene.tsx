import { motion, useReducedMotion } from 'motion/react';
import type { Category } from '../../lib/api';
import { CATEGORY_ICONS } from '../ui/Icon';
import { Boat } from './Boat';

// Every fold is one corner or edge that moves to its new place. The numbers are positions on the paper, 88 by 112.
const FOLDS = [
  { flat: 'M0 44L44 0L0 0Z', folded: 'M0 44L44 0L44 44Z', delay: 0.1 }, // top left corner
  { flat: 'M88 44L44 0L88 0Z', folded: 'M88 44L44 0L44 44Z', delay: 0.18 }, // top right corner
  { flat: 'M0 78L88 78L88 112L0 112Z', folded: 'M0 78L88 78L88 44L0 44Z', delay: 0.34 }, // bottom edge
];

/** A shared paper folds into a boat and sails out. It takes about one second and plays once. */
export function PaperBoatScene({ category }: { category: Category }) {
  const still = useReducedMotion() ?? false;

  return (
    <div aria-hidden="true" data-category={category} className="relative h-44 overflow-hidden rounded-[20px] bg-deep">
      {!still && <FoldingPaper category={category} />}
      <motion.div
        className="absolute bottom-7 w-32"
        style={{ x: '-50%', transformOrigin: '50% 100%' }}
        initial={still ? false : { left: '24%', scale: 0.9, opacity: 0 }}
        animate={{ left: '76%', scale: 0.8, opacity: 1 }}
        transition={{
          opacity: { delay: 0.54, duration: 0.1 },
          left: { delay: 0.64, duration: 0.6, ease: 'easeOut' },
          scale: { delay: 0.64, duration: 0.6, ease: 'easeOut' },
        }}
      >
        <Boat folded="category" className="w-full" />
      </motion.div>
      <svg viewBox="0 0 480 60" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-13 w-full fill-water">
        <path opacity="0.45" d="M0 14Q60 0 120 12T240 12T360 12T480 10V60H0z" />
        <path d="M0 36Q60 20 120 34T240 34T360 34T480 32V60H0z" />
      </svg>
    </div>
  );
}

function FoldingPaper({ category }: { category: Category }) {
  return (
    <motion.svg
      viewBox="0 0 88 112"
      className="scheme-light absolute top-3 left-[calc(24%-2.75rem)] w-22 overflow-visible"
      initial={{ y: 0, opacity: 1 }}
      animate={{ y: 36, opacity: 0 }}
      transition={{ y: { delay: 0.34, duration: 0.3 }, opacity: { delay: 0.56, duration: 0.1 } }}
    >
      <path className="fill-category" d="M44 0L88 44V78H0V44z" />
      <svg x="29" y="42" width="30" height="30" viewBox="0 0 24 24" className="fill-current text-category-ink">
        {CATEGORY_ICONS[category]}
      </svg>
      {FOLDS.map(({ flat, folded, delay }) => (
        <motion.path
          key={flat}
          strokeWidth="0.75"
          className="fill-[color-mix(in_srgb,var(--category-ink)_var(--shade),var(--category))] stroke-[color-mix(in_srgb,var(--category-ink)_var(--shade),var(--category))]"
          initial={{ d: flat, '--shade': '0%' }}
          animate={{ d: folded, '--shade': '30%' }}
          transition={{ delay, duration: 0.2, ease: 'easeInOut' }}
        />
      ))}
    </motion.svg>
  );
}
