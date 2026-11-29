import { COPY } from '../../../content/copy';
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
      label:
        mode === 'resume'
          ? COPY.jobReady.rules.lengthPages.resumeLabel
          : COPY.jobReady.rules.lengthPages.cvLabel,
      status: pageOk ? 'pass' : 'warning',
      weight: 50,
      earnedPoints: pageOk ? 50 : 20,
      message: pageOk
        ? mode === 'resume'
          ? COPY.jobReady.rules.lengthPages.resumePass
          : COPY.jobReady.rules.lengthPages.cvPass(estimatedPageCount)
        : mode === 'resume'
          ? COPY.jobReady.rules.lengthPages.resumeFail(estimatedPageCount)
          : COPY.jobReady.rules.lengthPages.cvFail(estimatedPageCount),
      fixTarget: 'customize',
    },
    {
      id: 'length-summary',
      category: 'length',
      label: COPY.jobReady.rules.lengthSummary.label,
      status: summaryOk ? 'pass' : 'warning',
      weight: 25,
      earnedPoints: summaryOk ? 25 : summaryLen > 0 ? 12 : 0,
      message: summaryOk
        ? COPY.jobReady.rules.lengthSummary.pass
        : summaryLen === 0
          ? COPY.jobReady.rules.lengthSummary.empty
          : COPY.jobReady.rules.lengthSummary.long,
      fixTarget: 'summary',
    },
    {
      id: 'length-no-walls',
      category: 'length',
      label: COPY.jobReady.rules.lengthWalls.label,
      status: !hasLongWall ? 'pass' : 'warning',
      weight: 25,
      earnedPoints: !hasLongWall ? 25 : 10,
      message: !hasLongWall
        ? COPY.jobReady.rules.lengthWalls.pass
        : COPY.jobReady.rules.lengthWalls.fail,
      fixTarget: 'experience',
    },
  ];
}
