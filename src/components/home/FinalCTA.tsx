import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { HOME_COPY } from './homeData';

interface FinalCTAProps {
  onStartBuilder: () => void;
}

export function FinalCTA({ onStartBuilder }: FinalCTAProps) {
  const prefersReduced = Boolean(useReducedMotion());

  return (
    <section className="px-4 py-14 sm:px-8 sm:py-20">
      <motion.div
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 32, rotateX: -12 }}
        whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative mx-auto max-w-app overflow-hidden rounded-[2rem] border border-white/50 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-14 text-center text-white shadow-[0_28px_70px_-18px_rgba(99,102,241,0.55)] sm:px-12 sm:py-16"
      >
        {/* Floating 3D-style translucent shapes */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            animate={prefersReduced ? undefined : { y: [-8, 8, -8], rotate: [0, 10, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-8 top-6 h-28 w-28 rounded-3xl border border-white/30 bg-white/15 backdrop-blur-md"
          />
          <motion.div
            animate={prefersReduced ? undefined : { y: [8, -8, 8], rotate: [0, -12, 0] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -right-6 bottom-6 h-32 w-32 rounded-full border border-white/25 bg-white/15 backdrop-blur-md"
          />
        </div>

        <div className="relative mx-auto max-w-xl">
          <h2 className="font-display text-2xl font-bold tracking-tight sm:text-4xl">
            {HOME_COPY.finalCta.title}
          </h2>
          <div className="mt-7">
            <button
              type="button"
              onClick={onStartBuilder}
              className="inline-flex h-12 items-center gap-2 rounded-2xl bg-white px-7 text-[14.5px] font-bold text-indigo-700 shadow-[0_14px_34px_-8px_rgba(15,23,42,0.45)] transition-transform hover:scale-[1.04] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-white/70 cursor-pointer"
            >
              {HOME_COPY.finalCta.button}
              <ArrowRight size={16} strokeWidth={2} />
            </button>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
