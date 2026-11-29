import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { HOME_COPY } from './homeData';

export function FAQ() {
  const prefersReduced = Boolean(useReducedMotion());
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-24">
      <div className="mx-auto max-w-2xl px-5 sm:px-8">
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {HOME_COPY.faq.title}
          </h2>
        </motion.div>

        <div className="mt-8 space-y-3">
          {HOME_COPY.faq.items.map((item, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={item.q}
                className={`rounded-2xl transition-all ${
                  isOpen
                    ? 'bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 p-[1.5px] shadow-[0_14px_34px_-12px_rgba(99,102,241,0.28)]'
                    : 'border border-white/70 bg-white/60 backdrop-blur-xl dark:border-white/15 dark:bg-white/5'
                }`}
              >
                <div
                  className={`rounded-[15px] ${
                    isOpen
                      ? 'bg-white/95 backdrop-blur-xl dark:bg-slate-900/95'
                      : 'bg-transparent'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-[14.5px] font-semibold text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 rounded-[15px] dark:text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={17}
                      strokeWidth={1.85}
                      className={`shrink-0 text-slate-500 transition-transform duration-200 dark:text-slate-400 ${
                        isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="max-w-prose px-5 pb-4 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
