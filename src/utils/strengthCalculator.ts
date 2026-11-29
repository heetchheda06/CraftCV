import { COPY } from '../content/copy';
import type { ResumeData } from '../types/resume';

export interface StrengthCheckItem {
  id: string;
  label: string;
  passed: boolean;
  points: number;
  tip: string;
  targetSection?: string;
}

export interface ResumeStrengthResult {
  score: number;
  level: string;
  checks: StrengthCheckItem[];
}

export function calculateResumeStrength(data: ResumeData): ResumeStrengthResult {
  const hasName = data.personalInfo.fullName.trim().length > 1;
  const hasContact =
    data.personalInfo.email.trim().length > 0 &&
    (data.personalInfo.phone.trim().length > 0 || data.personalInfo.location.trim().length > 0);
  const hasHeadline = data.personalInfo.headline.trim().length > 3;
  const summaryLen = data.summary.trim().length;
  const hasGoodSummary = summaryLen >= 80;
  const hasExperience = data.experience.length >= 1;
  const hasDetailedBullets = data.experience.some(
    (exp) => exp.bullets.filter((b) => b.trim().length >= 20).length >= 2
  );
  const hasMetrics = data.experience.some((exp) =>
    exp.bullets.some((b) => /\d+%|\$\d+|\d+\+|\d+\s*(years?|months?|patients?|students?|clients?|projects?|hours?)/i.test(b))
  );
  const hasEducation = data.education.length >= 1;
  const totalSkills = data.skills.reduce((sum, g) => sum + g.items.filter(Boolean).length, 0);
  const hasSkills = totalSkills >= 4;
  const hasExtras =
    data.certifications.length > 0 ||
    data.projects.length > 0 ||
    data.awards.length > 0 ||
    data.publications.length > 0 ||
    data.volunteering.length > 0;

  const checks: StrengthCheckItem[] = [
    {
      id: 'name',
      label: COPY.progress.checks.name.label,
      passed: hasName,
      points: 10,
      tip: COPY.progress.checks.name.tip,
      targetSection: 'personalInfo',
    },
    {
      id: 'contact',
      label: COPY.progress.checks.contact.label,
      passed: hasContact,
      points: 10,
      tip: COPY.progress.checks.contact.tip,
      targetSection: 'personalInfo',
    },
    {
      id: 'headline',
      label: COPY.progress.checks.headline.label,
      passed: hasHeadline,
      points: 10,
      tip: COPY.progress.checks.headline.tip,
      targetSection: 'personalInfo',
    },
    {
      id: 'summary',
      label: COPY.progress.checks.summary.label,
      passed: hasGoodSummary,
      points: 15,
      tip: COPY.progress.checks.summary.tip,
      targetSection: 'summary',
    },
    {
      id: 'experience',
      label: COPY.progress.checks.experience.label,
      passed: hasExperience,
      points: 15,
      tip: COPY.progress.checks.experience.tip,
      targetSection: 'experience',
    },
    {
      id: 'bullets',
      label: COPY.progress.checks.bullets.label,
      passed: hasDetailedBullets,
      points: 10,
      tip: COPY.progress.checks.bullets.tip,
      targetSection: 'experience',
    },
    {
      id: 'metrics',
      label: COPY.progress.checks.metrics.label,
      passed: hasMetrics,
      points: 10,
      tip: COPY.progress.checks.metrics.tip,
      targetSection: 'experience',
    },
    {
      id: 'education',
      label: COPY.progress.checks.education.label,
      passed: hasEducation,
      points: 10,
      tip: COPY.progress.checks.education.tip,
      targetSection: 'education',
    },
    {
      id: 'skills',
      label: COPY.progress.checks.skills.label,
      passed: hasSkills,
      points: 5,
      tip: COPY.progress.checks.skills.tip,
      targetSection: 'skills',
    },
    {
      id: 'extras',
      label: COPY.progress.checks.extras.label,
      passed: hasExtras,
      points: 5,
      tip: COPY.progress.checks.extras.tip,
      targetSection: 'certifications',
    },
  ];

  const score = checks.reduce((acc, item) => acc + (item.passed ? item.points : 0), 0);

  let level: string = COPY.progress.levels.start;
  if (score >= 85) level = COPY.progress.levels.standout;
  else if (score >= 65) level = COPY.progress.levels.strong;
  else if (score >= 40) level = COPY.progress.levels.good;

  return { score, level, checks };
}
