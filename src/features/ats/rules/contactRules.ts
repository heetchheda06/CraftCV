import type { ResumeDocument } from '../../../types/resume';
import type { AtsRuleResult } from '../types';

export function evaluateContactRules(resume: ResumeDocument): AtsRuleResult[] {
  const { personalInfo } = resume.data;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(personalInfo.email.trim());
  const hasPhone = personalInfo.phone.trim().length >= 7;
  const hasLocation = personalInfo.location.trim().length >= 2;
  const hasProfileLink = Boolean(
    personalInfo.linkedin.trim() ||
      personalInfo.website.trim() ||
      personalInfo.github?.trim()
  );

  return [
    {
      id: 'contact-name',
      category: 'contact',
      label: 'Full name present',
      status: personalInfo.fullName.trim().length >= 2 ? 'pass' : 'fail',
      weight: 25,
      earnedPoints: personalInfo.fullName.trim().length >= 2 ? 25 : 0,
      message:
        personalInfo.fullName.trim().length >= 2
          ? 'Your full name is clearly formatted at the top of the document.'
          : 'Add your full name so ATS parsers can index your candidate profile.',
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-email',
      category: 'contact',
      label: 'Valid email address',
      status: emailValid ? 'pass' : 'fail',
      weight: 25,
      earnedPoints: emailValid ? 25 : 0,
      message: emailValid
        ? 'Valid email detected for recruiter outreach.'
        : 'Provide a valid email address in Personal Info.',
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-phone',
      category: 'contact',
      label: 'Phone number',
      status: hasPhone ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasPhone ? 20 : 0,
      message: hasPhone
        ? 'Phone number is present.'
        : 'Add a phone number—many ATS forms require a phone field.',
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-location',
      category: 'contact',
      label: 'City / Location',
      status: hasLocation ? 'pass' : 'warning',
      weight: 15,
      earnedPoints: hasLocation ? 15 : 0,
      message: hasLocation
        ? 'Location helps match regional and hybrid/on-site job filters.'
        : 'Include your city and state/country to pass location-based screening.',
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-links',
      category: 'contact',
      label: 'LinkedIn, portfolio, or profile link',
      status: hasProfileLink ? 'pass' : 'warning',
      weight: 15,
      earnedPoints: hasProfileLink ? 15 : 0,
      message: hasProfileLink
        ? 'Professional profile or portfolio link included.'
        : 'Add a LinkedIn profile, portfolio website, or professional link.',
      fixTarget: 'personalInfo',
    },
  ];
}
