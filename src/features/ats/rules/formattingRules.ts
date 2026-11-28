import type { ResumeDocument } from '../../../types/resume';
import { ATS_SAFE_SYSTEM_FONTS } from '../config';
import type { AtsRuleResult } from '../types';

export function evaluateFormattingRules(resume: ResumeDocument): AtsRuleResult[] {
  const { customization, data } = resume;
  const isSingleColumn = customization.templateId !== 'creative';
  const isAtsTemplate = customization.templateId === 'ats-plain';
  const hasNoPhoto = !customization.showPhoto || !data.personalInfo.photoDataUrl;
  const hasReadableFont = ATS_SAFE_SYSTEM_FONTS.has(customization.fontPairing);
  const hasStandardDateFormat =
    customization.dateFormat === 'MM/YYYY' || customization.dateFormat === 'MMM YYYY';

  return [
    {
      id: 'format-single-column',
      category: 'formatting',
      label: 'Single-column ATS-safe layout',
      status: isAtsTemplate ? 'pass' : isSingleColumn ? 'pass' : 'warning',
      weight: 35,
      earnedPoints: isAtsTemplate ? 35 : isSingleColumn ? 28 : 10,
      message: isAtsTemplate
        ? 'Using the dedicated ATS-Plain single-column template.'
        : isSingleColumn
          ? 'Single-column flow reads cleanly top-to-bottom. Switch to ATS-Plain for maximum parser safety.'
          : 'Two-column sidebar layouts (Creative) can scramble reading order in older ATS software.',
      fixTarget: 'ats-safe',
    },
    {
      id: 'format-no-photo',
      category: 'formatting',
      label: 'No profile photo / embedded graphics',
      status: hasNoPhoto ? 'pass' : 'warning',
      weight: 25,
      earnedPoints: hasNoPhoto ? 25 : 8,
      message: hasNoPhoto
        ? 'No photos or decorative graphics enabled.'
        : 'Profile photos can trigger ATS image warnings or bias filters in some regions.',
      fixTarget: 'ats-safe',
    },
    {
      id: 'format-font',
      category: 'formatting',
      label: 'System-friendly readable font',
      status: hasReadableFont ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasReadableFont ? 20 : 12,
      message: hasReadableFont
        ? 'Clean sans-serif font pairing ensures reliable text extraction.'
        : 'Decorative serif pairings are best for human readers; sans-serif fonts like Inter or Roboto parse most reliably.',
      fixTarget: 'ats-safe',
    },
    {
      id: 'format-dates',
      category: 'formatting',
      label: 'Standard ATS date format',
      status: hasStandardDateFormat ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasStandardDateFormat ? 20 : 10,
      message: hasStandardDateFormat
        ? `Using standard ${customization.dateFormat} date formatting.`
        : 'Year-only or full-month text formats can confuse automated timeline calculators; MM/YYYY is safest.',
      fixTarget: 'ats-safe',
    },
  ];
}
