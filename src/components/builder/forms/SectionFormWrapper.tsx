import type { ReactNode } from 'react';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { COPY } from '../../../content/copy';
import type { OrderableSectionKey, SectionKey } from '../../../types/resume';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import { Button } from '../../ui';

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

      <div className="flex items-center justify-between border-t border-hairline pt-3">
        <Button
          variant="ghost"
          size="sm"
          disabled={!prevStep}
          onClick={() => prevStep && setActiveStep(prevStep)}
        >
          <ArrowLeft size={14} strokeWidth={1.5} />
          {COPY.common.back}
        </Button>

        <span className="text-[12px] text-ink-muted">
          {currentIndex + 1} / {stepsOrder.length}
        </span>

        <Button
          variant="secondary"
          size="sm"
          disabled={!nextStep}
          onClick={() => nextStep && setActiveStep(nextStep)}
        >
          Next
          <ArrowRight size={14} strokeWidth={1.5} />
        </Button>
      </div>
    </div>
  );
}
