import { COPY } from '../../../content/copy';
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
      label: COPY.jobReady.rules.formatColumn.label,
      status: isAtsTemplate ? 'pass' : isSingleColumn ? 'pass' : 'warning',
      weight: 35,
      earnedPoints: isAtsTemplate ? 35 : isSingleColumn ? 28 : 10,
      message: isAtsTemplate
        ? COPY.jobReady.rules.formatColumn.plain
        : isSingleColumn
          ? COPY.jobReady.rules.formatColumn.single
          : COPY.jobReady.rules.formatColumn.twoCol,
      fixTarget: 'ats-safe',
    },
    {
      id: 'format-no-photo',
      category: 'formatting',
      label: COPY.jobReady.rules.formatPhoto.label,
      status: hasNoPhoto ? 'pass' : 'warning',
      weight: 25,
      earnedPoints: hasNoPhoto ? 25 : 8,
      message: hasNoPhoto
        ? COPY.jobReady.rules.formatPhoto.pass
        : COPY.jobReady.rules.formatPhoto.warn,
      fixTarget: 'ats-safe',
    },
    {
      id: 'format-font',
      category: 'formatting',
      label: COPY.jobReady.rules.formatFont.label,
      status: hasReadableFont ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasReadableFont ? 20 : 12,
      message: hasReadableFont
        ? COPY.jobReady.rules.formatFont.pass
        : COPY.jobReady.rules.formatFont.warn,
      fixTarget: 'ats-safe',
    },
    {
      id: 'format-dates',
      category: 'formatting',
      label: COPY.jobReady.rules.formatDates.label,
      status: hasStandardDateFormat ? 'pass' : 'warning',
      weight: 20,
      earnedPoints: hasStandardDateFormat ? 20 : 10,
      message: hasStandardDateFormat
        ? COPY.jobReady.rules.formatDates.pass(customization.dateFormat)
        : COPY.jobReady.rules.formatDates.warn,
      fixTarget: 'ats-safe',
    },
  ];
}
