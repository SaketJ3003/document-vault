import { motion, useReducedMotion } from 'motion/react';
import { useEffect, useState } from 'react';
import { plural } from '../lib/format';

const MAX_DOWNLOADS = 3;

/**
 * The intro on the landing page: a shared document whose link runs out, download by download.
 * It plays once. With reduced motion it simply shows a link that is partly used.
 */
export function DrainingLink() {
  const reducedMotion = useReducedMotion();
  const [downloadsLeft, setDownloadsLeft] = useState(MAX_DOWNLOADS);

  useEffect(() => {
    if (reducedMotion || downloadsLeft === 0) {
      return;
    }
    const timer = setTimeout(() => setDownloadsLeft(downloadsLeft - 1), 1300);
    return () => clearTimeout(timer);
  }, [reducedMotion, downloadsLeft]);

  const left = reducedMotion ? 2 : downloadsLeft;
  const ended = left === 0;

  return (
    <motion.div
      role="img"
      aria-label="Example: a shared rent agreement that can be downloaded three times. After that, the link ends."
      initial={reducedMotion ? false : { y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className="w-full max-w-sm rounded-3xl bg-panel p-6 text-ink shadow-[0_30px_60px_-28px_#021c1c]"
    >
      <motion.svg
        viewBox="0 0 300 200"
        className="w-full rounded-2xl bg-wash"
        animate={{ opacity: ended ? 0.35 : 1 }}
      >
        <path className="fill-white" d="M62 28h128l48 48v124H62z" />
        <path className="fill-[#cfe6e1]" d="M190 28l48 48h-48z" />
        <path className="fill-[#0b5d5b]" d="M108 96l42-36 42 36v46h-84z" />
        <path className="fill-white" d="M139 142v-28h22v28" />
        <path className="stroke-[#9fc4be] stroke-[8]" d="M84 164h132M84 184h80" />
      </motion.svg>
      <p className="mt-5 text-lg font-medium">Rent agreement 2026.pdf</p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-wash">
        <motion.div
          className={`h-full rounded-full ${left === 1 ? 'bg-coral' : 'bg-water'}`}
          initial={false}
          animate={{ width: `${(left / MAX_DOWNLOADS) * 100}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </div>
      <p className="mt-2 font-medium">
        {ended ? 'This link has ended' : `${plural(left, 'download')} left`}
      </p>
    </motion.div>
  );
}
