import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle2, ChevronDown, Circle, ShieldCheck } from 'lucide-react';
import { COPY } from '../../content/copy';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { SectionKey } from '../../types/resume';
import { calculateResumeStrength } from '../../utils/strengthCalculator';
import { GlassCard, GradientIconTile } from './SharedPrimitives';

export function ResumeStrengthMeter() {
  const activeResume = useActiveResume();
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const prefersReduced = useReducedMotion();
  const [open, setOpen] = useState(false);

  const strength = calculateResumeStrength(activeResume.data);

  const stagePillClass =
    strength.score >= 85
      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300'
      : strength.score >= 50
        ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300'
        : 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300';

  const circumference = 2 * Math.PI * 14;
  const dashOffset = circumference - (strength.score / 100) * circumference;

  return (
    <GlassCard className="overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer hover:bg-white/40 dark:hover:bg-white/5 transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 rounded-3xl"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex h-9 w-9 shrink-0 items-center justify-center">
            <svg width="36" height="36" viewBox="0 0 36 36" className="-rotate-90">
              <circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="currentColor"
                strokeWidth="3.5"
                className="text-indigo-100 dark:text-white/10"
              />
              <motion.circle
                cx="18"
                cy="18"
                r="14"
                fill="none"
                stroke="url(#progressRingGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeDasharray={circumference}
                animate={{ strokeDashoffset: dashOffset }}
                transition={{ duration: prefersReduced ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}
              />
              <defs>
                <linearGradient id="progressRingGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#4f46e5" />
                  <stop offset="100%" stopColor="#d946ef" />
                </linearGradient>
              </defs>
            </svg>
            <GradientIconTile
              icon={ShieldCheck}
              size="sm"
              gradient="from-indigo-500 to-fuchsia-600"
              glow="bg-indigo-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 min-w-0">
            <span className="font-display text-[13.5px] font-semibold text-slate-900 dark:text-white">
              {COPY.progress.title}
            </span>
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${stagePillClass}`}
            >
              {strength.score}% · {strength.level}
            </span>
          </div>
        </div>

        <ChevronDown
          size={16}
          strokeWidth={1.75}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-indigo-100/70 px-4 py-3.5 dark:border-white/10">
              <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-white/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600"
                  animate={{ width: `${strength.score}%` }}
                  transition={{ duration: prefersReduced ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
                />
              </div>

              <ul className="grid gap-1 sm:grid-cols-2">
                {strength.checks.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => {
                        if (item.targetSection) {
                          setActiveStep(item.targetSection as SectionKey);
                        }
                      }}
                      className="flex w-full items-start gap-2 rounded-xl px-2 py-1 text-left text-[12px] hover:bg-indigo-50/70 dark:hover:bg-white/5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
                      title={item.tip}
                    >
                      {item.passed ? (
                        <CheckCircle2
                          size={14}
                          strokeWidth={1.85}
                          className="mt-0.5 shrink-0 text-emerald-500"
                        />
                      ) : (
                        <Circle
                          size={14}
                          strokeWidth={1.6}
                          className="mt-0.5 shrink-0 text-slate-400 dark:text-slate-500"
                        />
                      )}
                      <span
                        className={
                          item.passed
                            ? 'text-slate-400 line-through dark:text-slate-500'
                            : 'text-slate-700 dark:text-slate-200'
                        }
                      >
                        {item.label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </GlassCard>
  );
}
