import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { COPY } from '../../../content/copy';
import type { OrderableSectionKey, SectionKey } from '../../../types/resume';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import { STEP_METADATA } from '../WizardStepper';

interface SectionFormWrapperProps {
  sectionKey: SectionKey;
  title: string;
  description: string;
  children: ReactNode;
  stepsOrder: SectionKey[];
}

export function SectionFormWrapper({
  sectionKey,
  title,
  description,
  children,
  stepsOrder,
}: SectionFormWrapperProps) {
  const activeResume = useActiveResume();
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);

  const isOrderable = sectionKey !== 'personalInfo';
  const isHidden = isOrderable
    ? activeResume.customization.hiddenSections.includes(sectionKey as OrderableSectionKey)
    : false;

  const currentIndex = stepsOrder.indexOf(sectionKey);
  const prevStep = currentIndex > 0 ? stepsOrder[currentIndex - 1] : null;
  const nextStep =
    currentIndex >= 0 && currentIndex < stepsOrder.length - 1
      ? stepsOrder[currentIndex + 1]
      : null;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="sr-only">{title}</h2>
          <p className="text-[12px] text-ink-muted max-w-[48ch]">{description}</p>
        </div>

        {isOrderable && (
          <button
            type="button"
            onClick={() => toggleSectionVisibility(sectionKey as OrderableSectionKey)}
            className={`ui-transition inline-flex shrink-0 items-center gap-1.5 rounded-control border px-2 py-1 text-[12px] font-medium cursor-pointer ${
              isHidden
                ? 'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-300'
                : 'border-hairline bg-canvas-surface text-ink-secondary hover:bg-canvas-subtle'
            }`}
            title={
              isHidden
                ? COPY.sectionWrapper.hideHint
                : COPY.sectionWrapper.showHint
            }
          >
            {isHidden ? (
              <>
                <EyeOff size={13} strokeWidth={1.5} />
                <span>{COPY.sectionWrapper.hidden}</span>
              </>
            ) : (
              <>
                <Eye size={13} strokeWidth={1.5} className="text-teal-500" />
                <span>{COPY.sectionWrapper.shown}</span>
              </>
            )}
          </button>
        )}
      </div>

      {isHidden && (
        <div className="rounded-control border border-amber-200/80 bg-amber-50/60 px-3 py-2 text-[12px] text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
          {COPY.sectionWrapper.hiddenBanner}
        </div>
      )}

      <div className="space-y-3">{children}</div>

      <div className="sticky bottom-0 z-10 -mx-1 flex items-center justify-between rounded-2xl border border-white/80 bg-white/85 px-3 py-2.5 backdrop-blur-md shadow-[0_-6px_20px_-10px_rgba(79,70,229,0.14)] dark:border-white/10 dark:bg-slate-900/85">
        <button
          type="button"
          disabled={!prevStep}
          onClick={() => prevStep && setActiveStep(prevStep)}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 px-3 text-[12px] font-medium text-slate-700 shadow-2xs transition-all hover:bg-white disabled:opacity-40 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
        >
          <ArrowLeft size={14} strokeWidth={1.6} />
          {COPY.common.back}
        </button>

        <span className="text-[12px] font-medium text-slate-500 dark:text-slate-400">
          {currentIndex + 1} / {stepsOrder.length}
        </span>

        <button
          type="button"
          disabled={!nextStep}
          onClick={() => nextStep && setActiveStep(nextStep)}
          className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-3.5 text-[12px] font-semibold text-white shadow-[0_6px_18px_-4px_rgba(99,102,241,0.5)] transition-transform hover:scale-[1.02] active:scale-[0.97] disabled:opacity-40 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
        >
          {nextStep ? `Next: ${STEP_METADATA[nextStep]?.shortLabel ?? ''}` : 'Done'}
          <ArrowRight size={14} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
