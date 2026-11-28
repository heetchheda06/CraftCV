import type { ResumeDocument } from '../../../types/resume';
import type { AtsRuleResult } from '../types';

export function evaluateLengthRules(
  resume: ResumeDocument,
  estimatedPageCount = 1
): AtsRuleResult[] {
  const { mode, data } = resume;
  const summaryLen = data.summary.trim().length;
  const summaryOk =
    summaryLen === 0 ? false : mode === 'resume' ? summaryLen <= 550 : summaryLen <= 850;

  const pageOk =
    mode === 'resume' ? estimatedPageCount === 1 : estimatedPageCount >= 1 && estimatedPageCount <= 4;

  const hasLongWall = data.experience.some((exp) =>
    exp.bullets.some((b) => b.trim().split(/\s+/).length > 42)
  );

  return [
    {
      id: 'length-pages',
      category: 'length',
      label: mode === 'resume' ? 'Fits 1-page resume target' : 'Appropriate CV length',
      status: pageOk ? 'pass' : 'warning',
      weight: 50,
      earnedPoints: pageOk ? 50 : 20,
      message: pageOk
        ? mode === 'resume'
          ? 'Content fits cleanly on 1 page.'
          : `Multi-page CV spans ${estimatedPageCount} page(s), within normal bounds.`
        : mode === 'resume'
          ? `Resume currently spans ${estimatedPageCount} pages. Tighten bullets or switch to Multi-Page CV mode.`
          : `CV spans ${estimatedPageCount} pages; consider trimming older entries if not required.`,
      fixTarget: 'customize',
    },
    {
      id: 'length-summary',
      category: 'length',
      label: 'Scannable summary density',
      status: summaryOk ? 'pass' : summaryLen === 0 ? 'warning' : 'warning',
      weight: 25,
      earnedPoints: summaryOk ? 25 : summaryLen > 0 ? 12 : 0,
      message: summaryOk
        ? 'Summary is concise and avoids a wall of text.'
        : summaryLen === 0
          ? 'Add a 2–4 sentence summary.'
          : 'Summary is quite long; trim to 3–4 impactful sentences.',
      fixTarget: 'summary',
    },
    {
      id: 'length-no-walls',
      category: 'length',
      label: 'No dense text walls',
      status: !hasLongWall ? 'pass' : 'warning',
      weight: 25,
      earnedPoints: !hasLongWall ? 25 : 10,
      message: !hasLongWall
        ? 'No overly long paragraph bullets detected.'
        : 'At least one bullet exceeds 40 words. Split long paragraphs into crisp bullets.',
      fixTarget: 'experience',
    },
  ];
}
