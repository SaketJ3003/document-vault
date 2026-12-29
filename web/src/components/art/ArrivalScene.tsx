import { motion, useReducedMotion } from 'motion/react';
import { Waves } from '../Waves';
import { Boat } from './Boat';

/** What the receiver sees at the top of a shared link. */
export type Arrival = 'waiting' | 'open' | 'protected' | 'delivered' | 'ended';

// Where the boat is on the water, from left to right.
const POSITION: Record<Exclude<Arrival, 'ended'>, string> = {
  waiting: '21%',
  open: '50%',
  protected: '50%',
  delivered: '79%',
};

/** The boat brings the paper, and sails on without it. When the link has ended, the tide is out. */
export function ArrivalScene({ arrival }: { arrival: Arrival }) {
  const still = useReducedMotion() ?? false;

  if (arrival === 'ended') {
    return <LowTide />;
  }
  return (
    <div aria-hidden="true">
      <motion.div
        data-category="RENT"
        className="absolute bottom-7 w-32 sm:w-36"
        style={{ x: '-50%' }}
        initial={still ? false : { left: '-20%' }}
        animate={{ left: POSITION[arrival] }}
        transition={{ duration: still ? 0 : 0.9, ease: 'easeOut' }}
      >
        <div className="origin-bottom animate-[rock_2.4s_ease-in-out_2]">
          {(arrival === 'open' || arrival === 'protected') && <Sheet locked={arrival === 'protected'} />}
          <Boat folded="category" className="relative w-full" />
        </div>
      </motion.div>
      <Waves />
    </div>
  );
}

/** The paper that stands in the boat. With a password it shows only a lock. */
function Sheet({ locked }: { locked: boolean }) {
  return (
    <svg viewBox="0 0 80 104" className="absolute bottom-[34%] left-[23%] w-[56%] rotate-6">
      <path className="fill-white" d="M12 0h44l24 24v68a12 12 0 0 1-12 12H12A12 12 0 0 1 0 92V12A12 12 0 0 1 12 0z" />
      <path className="fill-[#cfe6e1]" d="M56 0l24 24H64a8 8 0 0 1-8-8z" />
      {locked ? (
        <>
          <path className="stroke-[#0b5d5b]" fill="none" strokeWidth="5" d="M20 32v-6a9 9 0 0 1 18 0v6" />
          <rect className="fill-brass" x="13" y="31" width="32" height="26" rx="8" />
        </>
      ) : (
        <g className="fill-[#0b5d5b]">
          <rect x="12" y="20" width="32" height="6" rx="3" />
          <rect x="12" y="34" width="52" height="5" rx="2.5" opacity="0.35" />
          <rect x="12" y="45" width="40" height="5" rx="2.5" opacity="0.35" />
        </g>
      )}
    </svg>
  );
}

/** Nothing left to take: the water is gone and the boat rests on the sand. */
function LowTide() {
  return (
    <div aria-hidden="true">
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-28 w-full">
        <path className="fill-[#e9cf94]" d="M0 52Q300 4 640 34T1200 40V120H0z" />
      </svg>
      <div data-category="RENT" className="absolute bottom-14 left-1/2 w-32 -translate-x-1/2 rotate-[-11deg] sm:w-36">
        <Boat folded="category" className="w-full" />
      </div>
      <svg viewBox="0 0 1200 120" preserveAspectRatio="none" className="absolute inset-x-0 -bottom-px h-28 w-full">
        <path className="fill-[#ffe9bd]" d="M0 80Q260 50 600 66T1200 62V120H0z" />
        <path className="fill-page" d="M0 104Q150 90 300 101T600 101T900 101T1200 97V120H0z" />
      </svg>
    </div>
  );
}
