import { describe, expect, it } from 'vitest';
import { getSampleResumeData } from '../../../data/sampleResumes';
import { extractJobKeywords, matchJobKeywords } from '../keywordExtractor';

describe('keywordExtractor (cross-domain NLP)', () => {
  it('removes stop-words and extracts meaningful healthcare credentials & phrases', () => {
    const healthcareJd = `
      Seeking a compassionate Registered Nurse (RN) with active BLS and ACLS certification.
      Must excel in patient assessment, electronic health records, triage, medication administration,
      and interdisciplinary care coordination within acute care hospital units.
    `;

    const extracted = extractJobKeywords(healthcareJd, 'healthcare');
    const terms = extracted.map((item) => item.term.toLowerCase());

    expect(extracted.length).toBeGreaterThan(3);
    expect(terms).not.toContain('with');
    expect(terms).not.toContain('seeking');
    expect(terms).toContain('patient assessment');
    expect(
      terms.some((term) => term === 'rn' || term === 'bls' || term === 'acls' || term === 'registered nurse'),
    ).toBe(true);
  });

  it('extracts relevant keywords for education and skilled trades job postings', () => {
    const educationJd = `
      Elementary Educator responsible for differentiated instruction, IEP compliance,
      classroom management, formative assessment, and parent communication. State teaching license required.
    `;
    const tradesJd = `
      Licensed Master Electrician for commercial HVAC wiring, blueprint reading,
      OSHA 30 safety compliance, preventive maintenance, and panel troubleshooting.
    `;

    const eduTerms = extractJobKeywords(educationJd, 'education').map((k) => k.term.toLowerCase());
    const tradesTerms = extractJobKeywords(tradesJd, 'trades').map((k) => k.term.toLowerCase());

    expect(
      eduTerms.some((t) => t.includes('classroom management') || t.includes('differentiated instruction') || t === 'iep'),
    ).toBe(true);
    expect(
      tradesTerms.some((t) => t.includes('osha') || t.includes('blueprint') || t.includes('preventive maintenance')),
    ).toBe(true);
  });

  it('computes matched vs missing keywords and match percentage accurately for business resumes', () => {
    const businessResume = getSampleResumeData('business');
    const alignedAndExtraJd = `
      Operations & Finance Manager with strong experience in financial modeling, budgeting,
      stakeholder management, process improvement, and Six Sigma Green Belt certification
      for multi-site quarterly forecasting and strategic planning.
    `;

    const result = matchJobKeywords(businessResume, alignedAndExtraJd, 'business');

    expect(result.hasJobDescription).toBe(true);
    expect(result.totalExtracted).toBeGreaterThan(0);
    expect(result.matched.length + result.missing.length).toBe(result.totalExtracted);
    expect(result.matchPercentage).toBeGreaterThanOrEqual(0);
    expect(result.matchPercentage).toBeLessThanOrEqual(100);
    expect(result.matched.some((m) => m.term.toLowerCase().includes('financial') || m.term.toLowerCase().includes('budget'))).toBe(true);
  });

  it('returns neutral empty state when job description is blank', () => {
    const resume = getSampleResumeData('education');
    const result = matchJobKeywords(resume, '   ', 'education');

    expect(result.hasJobDescription).toBe(false);
    expect(result.matched).toEqual([]);
    expect(result.missing).toEqual([]);
    expect(result.totalExtracted).toBe(0);
  });
});
