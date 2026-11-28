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
  level: 'Getting Started' | 'Good Foundation' | 'Strong' | 'Standout';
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
      label: 'Full name added',
      passed: hasName,
      points: 10,
      tip: 'Add your full name in Personal Info.',
      targetSection: 'personalInfo',
    },
    {
      id: 'contact',
      label: 'Email + phone or location provided',
      passed: hasContact,
      points: 10,
      tip: 'Ensure recruiters can reach you via email and phone/location.',
      targetSection: 'personalInfo',
    },
    {
      id: 'headline',
      label: 'Professional title / headline',
      passed: hasHeadline,
      points: 10,
      tip: 'Add a clear role title below your name.',
      targetSection: 'personalInfo',
    },
    {
      id: 'summary',
      label: 'Impactful summary (80+ chars)',
      passed: hasGoodSummary,
      points: 15,
      tip: 'Write a 2–4 sentence summary highlighting your core value.',
      targetSection: 'summary',
    },
    {
      id: 'experience',
      label: 'At least 1 experience or role entry',
      passed: hasExperience,
      points: 15,
      tip: 'Add work history, internships, or clinical/teaching placements.',
      targetSection: 'experience',
    },
    {
      id: 'bullets',
      label: 'Detailed achievement bullets (2+)',
      passed: hasDetailedBullets,
      points: 10,
      tip: 'Include at least two descriptive bullet points under an experience entry.',
      targetSection: 'experience',
    },
    {
      id: 'metrics',
      label: 'Quantified results (numbers, %, $)',
      passed: hasMetrics,
      points: 10,
      tip: 'Add numbers (e.g., "20%", "15 clients", "30 patients/day") to prove impact.',
      targetSection: 'experience',
    },
    {
      id: 'education',
      label: 'Education or training listed',
      passed: hasEducation,
      points: 10,
      tip: 'Include your highest degree, diploma, apprenticeship, or coursework.',
      targetSection: 'education',
    },
    {
      id: 'skills',
      label: '4+ relevant skills listed',
      passed: hasSkills,
      points: 5,
      tip: 'Add at least 4 core skills or competencies.',
      targetSection: 'skills',
    },
    {
      id: 'extras',
      label: 'Credentials, projects, or awards',
      passed: hasExtras,
      points: 5,
      tip: 'Stand out with a certification, license, project, award, or publication.',
      targetSection: 'certifications',
    },
  ];

  const score = checks.reduce((acc, item) => acc + (item.passed ? item.points : 0), 0);

  let level: ResumeStrengthResult['level'] = 'Getting Started';
  if (score >= 85) level = 'Standout';
  else if (score >= 65) level = 'Strong';
  else if (score >= 40) level = 'Good Foundation';

  return { score, level, checks };
}
