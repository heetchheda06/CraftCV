import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Download, FileText, Layers, ShieldCheck } from 'lucide-react';
import { HOME_COPY } from './homeData';

function JobReadyMiniPreview({ reduced }: { reduced: boolean }) {
  return (
    <div className="mb-5 flex h-28 items-center justify-center rounded-2xl border border-white/70 bg-gradient-to-br from-indigo-50/80 to-violet-50/80 p-4 dark:border-white/10 dark:from-indigo-950/50 dark:to-slate-900/60">
      <div className="flex items-center gap-4">
        <div className="relative flex h-16 w-16 items-center justify-center">
          <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
            <circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="currentColor"
              strokeWidth="6"
              className="text-indigo-100 dark:text-white/10"
            />
            <motion.circle
              cx="32"
              cy="32"
              r="26"
              fill="none"
              stroke="url(#bentoRingGrad)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray="163"
              initial={reduced ? { strokeDashoffset: 18 } : { strokeDashoffset: 163 }}
              whileInView={{ strokeDashoffset: 18 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />
            <defs>
              <linearGradient id="bentoRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#d946ef" />
              </linearGradient>
            </defs>
          </svg>
          <span className="absolute text-[13px] font-bold text-slate-900 dark:text-white">
            89%
          </span>
        </div>

        <div className="space-y-1.5">
          <div className="h-2 w-20 rounded-full bg-indigo-500/30" />
          <div className="h-2 w-14 rounded-full bg-teal-500/40" />
          <div className="h-2 w-16 rounded-full bg-slate-300/70 dark:bg-white/15" />
        </div>
      </div>
    </div>
  );
}

function SwitchLayoutsMiniPreview({ reduced }: { reduced: boolean }) {
  const [layoutIdx, setLayoutIdx] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(() => {
      setLayoutIdx((i) => (i + 1) % 3);
    }, 2200);
    return () => window.clearInterval(id);
  }, [reduced]);

  return (
    <div className="mb-5 flex h-28 items-center justify-center rounded-2xl border border-white/70 bg-gradient-to-br from-violet-50/80 to-fuchsia-50/80 p-4 dark:border-white/10 dark:from-violet-950/40 dark:to-slate-900/60">
      <motion.div
        key={layoutIdx}
        initial={reduced ? undefined : { opacity: 0.4, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="flex h-20 w-28 flex-col justify-between rounded-xl border border-white/80 bg-white p-2.5 shadow-sm dark:border-white/15 dark:bg-slate-800"
      >
        {layoutIdx === 0 && (
          <>
            <div className="h-2.5 w-14 rounded bg-indigo-500" />
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-600" />
              <div className="h-1.5 w-4/5 rounded bg-slate-200 dark:bg-slate-600" />
              <div className="h-1.5 w-3/4 rounded bg-slate-200 dark:bg-slate-600" />
            </div>
          </>
        )}
        {layoutIdx === 1 && (
          <div className="grid h-full grid-cols-3 gap-1.5">
            <div className="col-span-1 rounded bg-violet-500/25" />
            <div className="col-span-2 space-y-1 pt-0.5">
              <div className="h-2 w-10 rounded bg-violet-500" />
              <div className="h-1.5 w-full rounded bg-slate-200 dark:bg-slate-600" />
              <div className="h-1.5 w-4/5 rounded bg-slate-200 dark:bg-slate-600" />
            </div>
          </div>
        )}
        {layoutIdx === 2 && (
          <>
            <div className="mx-auto h-2 w-12 rounded bg-fuchsia-500" />
            <div className="space-y-1">
              <div className="mx-auto h-1.5 w-20 rounded bg-slate-200 dark:bg-slate-600" />
              <div className="mx-auto h-1.5 w-16 rounded bg-slate-200 dark:bg-slate-600" />
            </div>
          </>
        )}
      </motion.div>
    </div>
  );
}

function PdfTrayMiniPreview({ reduced }: { reduced: boolean }) {
  return (
    <div className="mb-5 flex h-28 flex-col items-center justify-center rounded-2xl border border-white/70 bg-gradient-to-br from-sky-50/80 to-indigo-50/80 p-4 dark:border-white/10 dark:from-sky-950/40 dark:to-slate-900/60">
      <motion.div
        animate={reduced ? undefined : { y: [-6, 4, -6] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-sky-500 text-white shadow-md"
      >
        <FileText size={18} strokeWidth={1.85} />
      </motion.div>
      <div className="mt-2.5 h-2.5 w-24 rounded-b-lg border-x-2 border-b-2 border-indigo-400/70 dark:border-indigo-400/50" />
    </div>
  );
}

export function FeaturesBento() {
  const prefersReduced = Boolean(useReducedMotion());

  const cards = [
    {
      icon: ShieldCheck,
      ...HOME_COPY.features.items[0],
      preview: <JobReadyMiniPreview reduced={prefersReduced} />,
    },
    {
      icon: Layers,
      ...HOME_COPY.features.items[1],
      preview: <SwitchLayoutsMiniPreview reduced={prefersReduced} />,
    },
    {
      icon: Download,
      ...HOME_COPY.features.items[2],
      preview: <PdfTrayMiniPreview reduced={prefersReduced} />,
    },
  ];

  return (
    <section id="features" className="py-16 sm:py-24">
      <div className="mx-auto max-w-app px-5 sm:px-8">
        <div className="max-w-prose">
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {HOME_COPY.features.title}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-300 sm:text-base">
            {HOME_COPY.features.subtitle}
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-3" style={{ perspective: '1000px' }}>
          {cards.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <motion.div
                key={feat.title}
                initial={
                  prefersReduced
                    ? { opacity: 1 }
                    : { opacity: 0, y: 36, rotateX: -18 }
                }
                whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: prefersReduced ? 0 : idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={prefersReduced ? undefined : { y: -6, scale: 1.02 }}
                className="rounded-3xl border border-white/70 bg-white/60 p-6 shadow-[0_14px_40px_-14px_rgba(79,70,229,0.16)] backdrop-blur-xl transition-colors hover:border-indigo-300/80 dark:border-white/15 dark:bg-white/5 dark:hover:border-indigo-400/50"
              >
                {feat.preview}
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/20 dark:text-indigo-300">
                    <Icon size={16} strokeWidth={1.85} />
                  </span>
                  <h3 className="font-display text-[16px] font-bold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                </div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-slate-600 dark:text-slate-300">
                  {feat.desc}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
