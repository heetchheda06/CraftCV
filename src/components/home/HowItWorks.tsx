import { motion, useReducedMotion } from 'framer-motion';
import { HOME_COPY } from './homeData';

export function HowItWorks() {
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden py-16 sm:py-24">
      <div className="mx-auto max-w-app px-5 sm:px-8" style={{ perspective: '1200px' }}>
        <div className="relative grid gap-8 md:grid-cols-3">
          {/* Connecting animated gradient line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-12 right-12 top-11 hidden h-0.5 overflow-hidden rounded-full bg-indigo-100 dark:bg-white/10 md:block"
          >
            <motion.div
              initial={prefersReduced ? { scaleX: 1 } : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
            />
          </div>

          {HOME_COPY.steps.items.map((item, idx) => (
            <motion.div
              key={item.step}
              initial={
                prefersReduced
                  ? { opacity: 1 }
                  : { opacity: 0, y: 36, rotateX: -20 }
              }
              whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{
                duration: 0.6,
                delay: prefersReduced ? 0 : idx * 0.1,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={prefersReduced ? undefined : { y: -4 }}
              className="relative rounded-3xl border border-white/70 bg-white/60 p-6 shadow-[0_14px_40px_-14px_rgba(79,70,229,0.16)] backdrop-blur-xl dark:border-white/15 dark:bg-white/5 dark:shadow-[0_14px_40px_-14px_rgba(79,70,229,0.28)]"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 font-display text-[15px] font-bold text-white shadow-[0_10px_24px_-6px_rgba(99,102,241,0.55)] ring-1 ring-white/40">
                {item.step}
              </div>

              <h2 className="font-display text-[17px] font-semibold tracking-tight text-slate-900 dark:text-white">
                {item.title}
              </h2>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                {item.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
