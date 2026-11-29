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

  const visibleSteps = stepsOrder.filter(
    (s) =>
      s === 'personalInfo' ||
      !activeResume.customization.hiddenSections.includes(s as OrderableSectionKey),
  );
  const completedVisible = visibleSteps.filter((s) => hasSectionContent(s, activeResume)).length;
  const progressPct = Math.round((completedVisible / Math.max(1, visibleSteps.length)) * 100);

  return (
    <div className="space-y-2.5">
      {/* Thin 2px progress line + quiet metadata */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-[12px]">
          <span className="font-medium text-ink-secondary">
            {completedVisible} of {visibleSteps.length} sections ready
          </span>
          <span className="font-medium text-accent">{progressPct}%</span>
        </div>
        <div className="h-[2px] w-full overflow-hidden rounded-full bg-hairline">
          <div
            className="ui-transition h-full rounded-full bg-accent"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Compact numbered steps */}
      <nav
        aria-label="Resume sections"
        className="custom-scrollbar flex items-center gap-1 overflow-x-auto pb-1"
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
              className={`ui-transition inline-flex shrink-0 items-center gap-1.5 rounded-control px-2 py-1 text-[12px] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                isActive
                  ? 'bg-accent-tint text-accent'
                  : isHidden
                    ? 'text-ink-subtle hover:bg-canvas-subtle'
                    : 'text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary'
              }`}
            >
              <span
                className={`inline-flex h-4 w-4 items-center justify-center rounded-full text-[10px] font-medium ${
                  isActive
                    ? 'bg-accent text-white'
                    : isCompleted
                      ? 'bg-teal-100 text-teal-700 dark:bg-teal-950/60 dark:text-teal-300'
                      : 'bg-canvas-subtle text-ink-muted'
                }`}
              >
                {idx + 1}
              </span>
              <span className={isHidden ? 'line-through opacity-70' : ''}>{meta.shortLabel}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
