import {
  Award,
  BookOpen,
  Briefcase,
  Check,
  Coffee,
  EyeOff,
  FolderKanban,
  GraduationCap,
  HeartHandshake,
  Languages,
  Layers,
  Sparkles,
  StickyNote,
  Trophy,
  User,
  Users,
} from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { OrderableSectionKey, SectionKey } from '../../types/resume';

export interface StepConfig {
  key: SectionKey;
  label: string;
  shortLabel: string;
  description: string;
}

export const STEP_METADATA: Record<SectionKey, StepConfig> = {
  personalInfo: {
    key: 'personalInfo',
    label: 'Personal Information',
    shortLabel: 'Personal',
    description: 'Your name, headline, contact details, and optional profile photo.',
  },
  summary: {
    key: 'summary',
    label: 'Summary / Objective',
    shortLabel: 'Summary',
    description: 'A crisp introduction summarizing your strengths, focus, and value.',
  },
  experience: {
    key: 'experience',
    label: 'Work Experience',
    shortLabel: 'Experience',
    description: 'Roles, clinical rotations, internships, teaching, or freelance practice.',
  },
  education: {
    key: 'education',
    label: 'Education',
    shortLabel: 'Education',
    description: 'Degrees, diplomas, apprenticeships, coursework, and academic honors.',
  },
  skills: {
    key: 'skills',
    label: 'Skills & Competencies',
    shortLabel: 'Skills',
    description: 'Group your core skills, tools, procedures, or subject specialties.',
  },
  projects: {
    key: 'projects',
    label: 'Projects & Portfolios',
    shortLabel: 'Projects',
    description: 'Capstones, exhibitions, client engagements, grants, or key initiatives.',
  },
  certifications: {
    key: 'certifications',
    label: 'Certifications & Licenses',
    shortLabel: 'Certifications',
    description: 'Certificates, courses, professional licenses, board admissions, and credentials you achieved.',
  },
  awards: {
    key: 'awards',
    label: 'Achievements & Awards',
    shortLabel: 'Awards',
    description: 'Fellowships, honors, scholarships, and professional recognitions.',
  },
  languages: {
    key: 'languages',
    label: 'Languages',
    shortLabel: 'Languages',
    description: 'Spoken and written languages with proficiency levels.',
  },
  volunteering: {
    key: 'volunteering',
    label: 'Volunteering & Service',
    shortLabel: 'Volunteer',
    description: 'Pro bono work, community organizations, and civic involvement.',
  },
  publications: {
    key: 'publications',
    label: 'Publications & Research',
    shortLabel: 'Research',
    description: 'Articles, monographs, clinical papers, conference talks, and policy briefs.',
  },
  references: {
    key: 'references',
    label: 'References',
    shortLabel: 'References',
    description: 'Professional or academic references, or an "available upon request" note.',
  },
  hobbies: {
    key: 'hobbies',
    label: 'Interests & Hobbies',
    shortLabel: 'Hobbies',
    description: 'Optional personal interests that add warmth or domain relevance.',
  },
  customSections: {
    key: 'customSections',
    label: 'Custom Sections',
    shortLabel: 'Custom',
    description: 'Add your own section titles such as Grants, Rotations, or Exhibitions.',
  },
};

const STEP_ICONS: Record<SectionKey, typeof User> = {
  personalInfo: User,
  summary: StickyNote,
  experience: Briefcase,
  education: GraduationCap,
  skills: Sparkles,
  projects: FolderKanban,
  certifications: Award,
  awards: Trophy,
  languages: Languages,
  volunteering: HeartHandshake,
  publications: BookOpen,
  references: Users,
  hobbies: Coffee,
  customSections: Layers,
};

function hasSectionContent(key: SectionKey, resume: ReturnType<typeof useActiveResume>): boolean {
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
      !activeResume.customization.hiddenSections.includes(s as OrderableSectionKey)
  );
  const completedVisible = visibleSteps.filter((s) => hasSectionContent(s, activeResume)).length;
  const progressPct = Math.round((completedVisible / Math.max(1, visibleSteps.length)) * 100);

  return (
    <div className="space-y-3">
      {/* Progress bar */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Wizard Progress ({completedVisible}/{visibleSteps.length} active sections)
          </span>
          <span className="font-semibold text-indigo-600 dark:text-indigo-400">
            {progressPct}%
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-teal-500 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Horizontal scrollable step pills */}
      <nav aria-label="Resume sections" className="custom-scrollbar flex gap-1.5 overflow-x-auto pb-1">
        {stepsOrder.map((key) => {
          const meta = STEP_METADATA[key];
          const Icon = STEP_ICONS[key];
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
              className={`group inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-medium ui-transition ${
                isActive
                  ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                  : isHidden
                    ? 'border-slate-200/80 bg-slate-100/70 text-slate-400 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-700'
              }`}
              title={`${meta.label}${isHidden ? ' (Hidden on resume)' : ''}`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{meta.shortLabel}</span>
              {isHidden ? (
                <EyeOff className="h-3 w-3 opacity-65" />
              ) : isCompleted && !isActive ? (
                <Check className="h-3 w-3 text-teal-600 dark:text-teal-400" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
