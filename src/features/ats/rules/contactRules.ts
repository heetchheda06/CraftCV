import { COPY } from '../../../content/copy';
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
      label: COPY.jobReady.rules.contactName.label,
      status: personalInfo.fullName.trim().length >= 2 ? 'pass' : 'fail',
      weight: 25,
      earnedPoints: personalInfo.fullName.trim().length >= 2 ? 25 : 0,
      message:
        personalInfo.fullName.trim().length >= 2
          ? COPY.jobReady.rules.contactName.pass
          : COPY.jobReady.rules.contactName.fail,
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-email',
      category: 'contact',
      label: COPY.jobReady.rules.contactEmail.label,
      status: emailValid ? 'pass' : 'fail',
      weight: 25,
      earnedPoints: emailValid ? 25 : 0,
      message: emailValid
        ? COPY.jobReady.rules.contactEmail.pass
        : COPY.jobReady.rules.contactEmail.fail,
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-phone',
      category: 'contact',
      label: COPY.jobReady.rules.contactPhone.label,
      status: hasPhone ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasPhone ? 20 : 0,
      message: hasPhone
        ? COPY.jobReady.rules.contactPhone.pass
        : COPY.jobReady.rules.contactPhone.fail,
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-location',
      category: 'contact',
      label: COPY.jobReady.rules.contactLocation.label,
      status: hasLocation ? 'pass' : 'warning',
      weight: 15,
      earnedPoints: hasLocation ? 15 : 0,
      message: hasLocation
        ? COPY.jobReady.rules.contactLocation.pass
        : COPY.jobReady.rules.contactLocation.fail,
      fixTarget: 'personalInfo',
    },
    {
      id: 'contact-links',
      category: 'contact',
      label: COPY.jobReady.rules.contactLinks.label,
      status: hasProfileLink ? 'pass' : 'warning',
      weight: 15,
      earnedPoints: hasProfileLink ? 15 : 0,
      message: hasProfileLink
        ? COPY.jobReady.rules.contactLinks.pass
        : COPY.jobReady.rules.contactLinks.fail,
      fixTarget: 'personalInfo',
    },
  ];
}
