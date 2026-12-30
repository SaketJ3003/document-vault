import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { plural } from '../../lib/format';
import { Boat } from '../art/Boat';
import { Icon } from '../ui/Icon';

const MAX_DOWNLOADS = 3;
const STEP_MS = 1700;
const REST_MS = 2000; // how long the ended link stays before the story starts again

/** The story in the header: a shared paper sails away while its link runs out. Then it starts again. */
export function useSailing() {
  const reducedMotion = useReducedMotion() ?? false;
  const [paused, setPaused] = useState(false);
  const [round, setRound] = useState(0);
  const [downloadsLeft, setDownloadsLeft] = useState(MAX_DOWNLOADS);

  useEffect(() => {
    if (reducedMotion || paused) {
      return;
    }
    const timer = setTimeout(
      () => {
        if (downloadsLeft > 0) {
          setDownloadsLeft(downloadsLeft - 1);
        } else {
          setDownloadsLeft(MAX_DOWNLOADS);
          setRound(round + 1);
        }
      },
      downloadsLeft > 0 ? STEP_MS : REST_MS,
    );
    return () => clearTimeout(timer);
  }, [reducedMotion, paused, round, downloadsLeft]);

  // Without motion the picture shows a link that is partly used.
  return { reducedMotion, paused, setPaused, round, downloadsLeft: reducedMotion ? 2 : downloadsLeft };
}

type Sailing = ReturnType<typeof useSailing>;

/**
 * The paper that left the trunk: a boat on the waves, with what is left of its link above it.
 * It must stand before <Waves />, so that the water covers its hull.
 */
export function SailingBoat({ reducedMotion, paused, round, downloadsLeft }: Sailing) {
  const away = 1 - downloadsLeft / MAX_DOWNLOADS;
  const ended = downloadsLeft === 0;

  return (
    <motion.div
      key={round}
      role="img"
      aria-label="Example: a shared paper sails away as a boat. Each of its three downloads uses one up, and then the link closes."
      className="absolute bottom-7 grid w-46 justify-items-center gap-3 sm:bottom-8 sm:w-52"
      initial={reducedMotion ? false : { left: '48%', opacity: 0 }}
      animate={{ left: `${43 - away * 40}%`, opacity: 1 }}
      transition={{ duration: reducedMotion ? 0 : STEP_MS / 1000, ease: 'linear', opacity: { duration: 0.25 } }}
    >
      <div className="w-full rounded-[20px] bg-panel px-4 pt-2.5 pb-3.5 text-center text-ink">
        <p className="font-semibold">{ended ? 'This link has closed' : `${plural(downloadsLeft, 'download')} left`}</p>
        <div className="mt-2 h-2 overflow-hidden rounded-full bg-wash">
          <div
            className={`h-full rounded-full transition-[width] duration-250 ${downloadsLeft === 1 ? 'bg-coral' : 'bg-teal'}`}
            style={{ width: `${(downloadsLeft / MAX_DOWNLOADS) * 100}%` }}
          />
        </div>
      </div>
      <motion.div
        data-category="RENT"
        className="w-28 sm:w-32"
        animate={ended && !reducedMotion ? { y: 46, opacity: 0 } : { y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: 'easeIn' }}
      >
        <div className={`origin-bottom ${paused ? '' : 'animate-[rock_2.4s_ease-in-out_infinite]'}`}>
          <Boat folded="category" className="w-full" />
        </div>
      </motion.div>
    </motion.div>
  );
}

/** Movement that never stops needs an off switch. */
export function PauseButton({ reducedMotion, paused, setPaused }: Sailing) {
  if (reducedMotion) {
    return null;
  }
  return (
    <button
      type="button"
      onClick={() => setPaused(!paused)}
      aria-label={paused ? 'Play the animation' : 'Pause the animation'}
      className="grid size-11 cursor-pointer place-items-center rounded-full text-white transition duration-150 hover:bg-white/12 active:scale-95"
    >
      <Icon name={paused ? 'play' : 'pause'} className="size-5" />
    </button>
  );
}
