import { useState } from 'react';
import { CheckCircle2, ChevronDown, ChevronUp, Circle, ShieldCheck } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { calculateResumeStrength } from '../../utils/strengthCalculator';
import type { SectionKey } from '../../types/resume';

export function ResumeStrengthMeter() {
  const activeResume = useActiveResume();
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const [open, setOpen] = useState(false);

  const strength = calculateResumeStrength(activeResume.data);

  const badgeColor =
    strength.score >= 85
      ? 'text-teal-700 bg-teal-50 border-teal-200 dark:text-teal-300 dark:bg-teal-950/40 dark:border-teal-800'
      : strength.score >= 60
        ? 'text-indigo-700 bg-indigo-50 border-indigo-200 dark:text-indigo-300 dark:bg-indigo-950/40 dark:border-indigo-800'
        : 'text-amber-700 bg-amber-50 border-amber-200 dark:text-amber-300 dark:bg-amber-950/40 dark:border-amber-800';

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left"
      >
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Resume Strength
          </span>
          <span className={`rounded-full border px-2 py-0.5 text-[11px] font-semibold ${badgeColor}`}>
            {strength.score}% · {strength.level}
          </span>
        </div>
        {open ? (
          <ChevronUp className="h-4 w-4 text-slate-400" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-400" />
        )}
      </button>

      {open && (
        <div className="border-t border-slate-100 px-3.5 py-3 dark:border-slate-800">
          <div className="mb-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all duration-300"
              style={{ width: `${strength.score}%` }}
            />
          </div>
          <ul className="grid gap-1.5 sm:grid-cols-2">
            {strength.checks.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.targetSection) {
                      setActiveStep(item.targetSection as SectionKey);
                    }
                  }}
                  className="flex w-full items-start gap-2 rounded-lg p-1.5 text-left text-xs transition hover:bg-slate-50 dark:hover:bg-slate-800/70"
                  title={item.tip}
                >
                  {item.passed ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                  ) : (
                    <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-300 dark:text-slate-600" />
                  )}
                  <span
                    className={
                      item.passed
                        ? 'text-slate-600 line-through decoration-slate-300 dark:text-slate-400'
                        : 'font-medium text-slate-800 dark:text-slate-200'
                    }
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
