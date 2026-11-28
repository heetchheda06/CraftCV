import { describe, expect, it } from 'vitest';
import {
  createDefaultCustomization,
  createEmptyResumeData,
  getSampleResumeData,
} from '../../../data/sampleResumes';
import type { DomainId, ResumeDocument } from '../../../types/resume';
import { evaluateAts, extractAtsPlainText, isAtsSafeConfiguration } from '../atsEngine';

function makeDoc(domain: DomainId, overrides?: Partial<ResumeDocument>): ResumeDocument {
  const now = '2026-01-01T00:00:00.000Z';
  const baseCustomization = createDefaultCustomization(domain);
  return {
    id: `test-${domain}`,
    name: `Test ${domain} Resume`,
    domain,
    mode: 'resume',
    data: getSampleResumeData(domain),
    customization: {
      ...baseCustomization,
      templateId: 'ats-plain',
      fontPairing: 'inter-inter',
      dateFormat: 'MM/YYYY',
      showPhoto: false,
    },
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('atsEngine (multi-domain evaluation & safeguards)', () => {
  it.each<DomainId>(['healthcare', 'education', 'trades', 'business'])(
    'evaluates %s sample resume cleanly with valid 0-100 score and categories',
    (domain) => {
      const doc = makeDoc(domain);
      const report = evaluateAts(doc, undefined, 1);

      expect(report.overallScore).toBeGreaterThanOrEqual(65);
      expect(report.overallScore).toBeLessThanOrEqual(100);
      expect(report.categories).toHaveLength(7);
      expect(report.isAtsSafeConfig).toBe(true);
      expect(report.parsingWarnings).toEqual([]);
      expect(report.plainText.length).toBeGreaterThan(100);
    },
  );

  it('scores an empty resume below 50 with prioritized actionable top fixes', () => {
    const emptyDoc = makeDoc('general', {
      data: createEmptyResumeData(),
    });

    const report = evaluateAts(emptyDoc, undefined, 1);

    expect(report.overallScore).toBeLessThan(50);
    expect(report.scoreBand).toBe('low');
    expect(report.topFixes.length).toBeGreaterThan(0);
    expect(report.topFixes.length).toBeLessThanOrEqual(5);
  });

  it('flags parsing warnings for two-column templates with photo and passes once ATS-safe', () => {
    const baseData = getSampleResumeData('creative');
    baseData.personalInfo.photoDataUrl = 'data:image/png;base64,iVBORw0KGgo=';

    const riskyCustomization = {
      ...createDefaultCustomization('creative'),
      templateId: 'creative' as const,
      showPhoto: true,
    };

    expect(isAtsSafeConfiguration(riskyCustomization, true)).toBe(false);

    const riskyDoc = makeDoc('creative', {
      data: baseData,
      customization: riskyCustomization,
    });
    const riskyReport = evaluateAts(riskyDoc, undefined, 1);

    expect(riskyReport.isAtsSafeConfig).toBe(false);
    expect(riskyReport.parsingWarnings.length).toBeGreaterThan(0);

    const safeCustomization = {
      ...riskyCustomization,
      templateId: 'ats-plain' as const,
      fontPairing: 'inter-inter' as const,
      dateFormat: 'MM/YYYY' as const,
      showPhoto: false,
    };

    expect(isAtsSafeConfiguration(safeCustomization, true)).toBe(true);

    const safeDoc = makeDoc('creative', {
      data: baseData,
      customization: safeCustomization,
    });
    const safeReport = evaluateAts(safeDoc, undefined, 1);

    expect(safeReport.isAtsSafeConfig).toBe(true);
    expect(safeReport.parsingWarnings).toEqual([]);
  });

  it('detects weak verbs and missing metrics for smart suggestions', () => {
    const doc = makeDoc('education');
    doc.data.experience[0].bullets = [
      'Responsible for helping students with daily assignments',
      'Led 4th grade literacy workshop, improving standardized reading scores by 18%',
    ];

    const report = evaluateAts(doc, undefined, 1);

    expect(report.suggestions.weakVerbs.length).toBeGreaterThan(0);
    expect(report.suggestions.missingMetrics.length).toBeGreaterThan(0);
    expect(report.suggestions.weakVerbs[0].alternatives.length).toBeGreaterThanOrEqual(3);
  });

  it('generates clean reading-order plain text output', () => {
    const doc = makeDoc('healthcare');
    const text = extractAtsPlainText(doc);

    expect(text).toContain(doc.data.personalInfo.fullName);
    expect(text).toContain('SUMMARY');
    expect(text).toContain('EXPERIENCE');
  });
});
