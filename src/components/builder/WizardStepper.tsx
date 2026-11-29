import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { COPY } from '../../content/copy';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { OrderableSectionKey, SectionKey } from '../../types/resume';

export interface StepConfig {
  key: SectionKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const STEP_METADATA: Record<SectionKey, StepConfig> = {
  personalInfo: { key: 'personalInfo', ...COPY.steps.personalInfo },
  summary: { key: 'summary', ...COPY.steps.summary },
  experience: { key: 'experience', ...COPY.steps.experience },
  education: { key: 'education', ...COPY.steps.education },
  skills: { key: 'skills', ...COPY.steps.skills },
  projects: { key: 'projects', ...COPY.steps.projects },
  certifications: { key: 'certifications', ...COPY.steps.certifications },
  awards: { key: 'awards', ...COPY.steps.awards },
  languages: { key: 'languages', ...COPY.steps.languages },
  volunteering: { key: 'volunteering', ...COPY.steps.volunteering },
  publications: { key: 'publications', ...COPY.steps.publications },
  references: { key: 'references', ...COPY.steps.references },
  hobbies: { key: 'hobbies', ...COPY.steps.hobbies },
  customSections: { key: 'customSections', ...COPY.steps.customSections },
};

export function hasSectionContent(
  key: SectionKey,
  resume: ReturnType<typeof useActiveResume>,
): boolean {
  const { data } = resume;
  switch (key) {
    case 'personalInfo':
      return Boolean(data.personalInfo.fullName.trim() && data.personalInfo.email.trim());
    case 'summary':
      return data.summary.trim().length >= 20;
    case 'experience':
      return data.experience.length > 0;
    case 'education':
      return data.education.length > 0;
    case 'skills':
      return data.skills.some((g) => g.items.length > 0);
    case 'projects':
      return data.projects.length > 0;
    case 'certifications':
      return data.certifications.length > 0;
    case 'awards':
      return data.awards.length > 0;
    case 'languages':
      return data.languages.length > 0;
    case 'volunteering':
      return data.volunteering.length > 0;
    case 'publications':
      return data.publications.length > 0;
    case 'references':
      return data.references.length > 0 || data.referencesOnRequest;
    case 'hobbies':
      return data.hobbies.length > 0;
    case 'customSections':
      return data.customSections.length > 0;
    default:
      return false;
  }
}

interface WizardStepperProps {
  stepsOrder: SectionKey[];
}

export function WizardStepper({ stepsOrder }: WizardStepperProps) {
  const activeResume = useActiveResume();
  const activeStep = useResumeStore((s) => s.activeStep);
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const prefersReduced = Boolean(useReducedMotion());
  const navRef = useRef<HTMLElement>(null);
  const prevCompletedRef = useRef<Set<SectionKey>>(new Set());
  const [burstKey, setBurstKey] = useState<SectionKey | null>(null);

  const visibleSteps = stepsOrder.filter(
    (s) =>
      s === 'personalInfo' ||
      !activeResume.customization.hiddenSections.includes(s as OrderableSectionKey),
  );
  const completedVisible = visibleSteps.filter((s) => hasSectionContent(s, activeResume)).length;
  const progressPct = Math.round((completedVisible / Math.max(1, visibleSteps.length)) * 100);

  useEffect(() => {
    const nextCompleted = new Set<SectionKey>();
    for (const key of stepsOrder) {
      if (hasSectionContent(key, activeResume)) {
        nextCompleted.add(key);
        if (!prevCompletedRef.current.has(key) && prevCompletedRef.current.size > 0 && !prefersReduced) {
          setBurstKey(key);
          window.setTimeout(() => setBurstKey(null), 900);
        }
      }
    }
    prevCompletedRef.current = nextCompleted;
  }, [activeResume, stepsOrder, prefersReduced]);

  const scrollByAmount = (delta: number) => {
    navRef.current?.scrollBy({ left: delta, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-slate-600 dark:text-slate-300">
            {completedVisible} of {visibleSteps.length} sections ready
          </span>
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">{progressPct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-indigo-100 dark:bg-white/10">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600"
            animate={{ width: `${progressPct}%` }}
            transition={{ duration: prefersReduced ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
          />
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => scrollByAmount(-140)}
          aria-label="Scroll sections left"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/75 text-slate-500 shadow-2xs backdrop-blur-md hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 cursor-pointer"
        >
          <ChevronLeft size={14} strokeWidth={1.75} />
        </button>

        <nav
          ref={navRef}
          aria-label="Resume sections"
          className="custom-scrollbar flex flex-1 items-center gap-1.5 overflow-x-auto py-0.5"
        >
          {stepsOrder.map((key, idx) => {
            const meta = STEP_METADATA[key];
            const isActive = activeStep === key;
            const isCompleted = hasSectionContent(key, activeResume);
            const isHidden =
              key !== 'personalInfo' &&
              activeResume.customization.hiddenSections.includes(key as OrderableSectionKey);

            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveStep(key)}
                title={`${meta.label}${isHidden ? ' (Hidden)' : ''}`}
                className={`relative inline-flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[12px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 ${
                  isActive
                    ? 'text-white'
                    : isHidden
                      ? 'text-slate-400 opacity-60 hover:bg-white/60 dark:text-slate-500'
                      : 'bg-white/60 text-slate-600 hover:bg-white hover:text-slate-900 dark:bg-white/5 dark:text-slate-300 dark:hover:bg-white/10'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="builder-active-step"
                    transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 shadow-[0_6px_16px_-4px_rgba(99,102,241,0.55)]"
                  />
                )}
                <span className="relative z-10 inline-flex items-center gap-1.5">
                  {isCompleted && !isHidden ? (
                    <Check
                      size={12}
                      strokeWidth={2.5}
                      className={isActive ? 'text-white' : 'text-emerald-500'}
                    />
                  ) : (
                    <span className="text-[11px] opacity-80">{idx + 1}.</span>
                  )}
                  <span className={isHidden ? 'line-through opacity-70' : ''}>{meta.shortLabel}</span>
                </span>
                {burstKey === key && (
                  <motion.span
                    initial={{ scale: 0.4, opacity: 1, y: 0 }}
                    animate={{ scale: 1.4, opacity: 0, y: -12 }}
                    transition={{ duration: 0.7 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 right-1 z-20 text-fuchsia-500"
                  >
                    <Sparkles size={13} />
                  </motion.span>
                )}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => scrollByAmount(140)}
          aria-label="Scroll sections right"
          className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-xl border border-white/80 bg-white/75 text-slate-500 shadow-2xs backdrop-blur-md hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 cursor-pointer"
        >
          <ChevronRight size={14} strokeWidth={1.75} />
        </button>
      </div>
    </div>
  );
}
