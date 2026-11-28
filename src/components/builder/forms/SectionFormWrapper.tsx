import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import type { OrderableSectionKey, SectionKey } from '../../../types/resume';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';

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
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
        <div>
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            {title}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        </div>

        {isOrderable && (
          <button
            type="button"
            onClick={() => toggleSectionVisibility(sectionKey as OrderableSectionKey)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium ui-transition ${
              isHidden
                ? 'border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
            }`}
            title={
              isHidden
                ? 'This section is currently hidden on your document. Click to show it.'
                : 'This section is visible on your document. Click to hide it.'
            }
          >
            {isHidden ? (
              <>
                <EyeOff className="h-3.5 w-3.5" />
                Hidden on resume
              </>
            ) : (
              <>
                <Eye className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                Visible on resume
              </>
            )}
          </button>
        )}
      </div>

      {isHidden && (
        <div className="rounded-lg border border-amber-200 bg-amber-50/70 px-3 py-2 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          This section is currently toggled off for your {activeResume.mode === 'cv' ? 'CV' : 'resume'}. You can still edit it here and enable visibility whenever you’re ready.
        </div>
      )}

      <div className="space-y-4">{children}</div>

      <div className="flex items-center justify-between border-t border-slate-200 pt-4 dark:border-slate-800">
        <button
          type="button"
          disabled={!prevStep}
          onClick={() => prevStep && setActiveStep(prevStep)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 shadow-2xs ui-transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Previous
        </button>

        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
          Step {currentIndex + 1} of {stepsOrder.length}
        </span>

        <button
          type="button"
          disabled={!nextStep}
          onClick={() => nextStep && setActiveStep(nextStep)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-xs ui-transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
        >
          Next
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
