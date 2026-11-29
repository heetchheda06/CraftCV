import { COPY } from '../../../content/copy';
import type { ResumeDocument } from '../../../types/resume';
import {
  bulletStartsWithActionVerb,
  detectMissingMetrics,
  detectWeakVerbs,
} from '../actionVerbs';
import type { AtsRuleResult } from '../types';

export function evaluateContentRules(resume: ResumeDocument): AtsRuleResult[] {
  const { data, domain } = resume;
  const allBullets = data.experience
    .flatMap((exp) => exp.bullets.map((b) => b.trim()))
    .filter(Boolean);

  const weakVerbs = detectWeakVerbs(data, domain);
  const missingMetrics = detectMissingMetrics(data, domain);

  const strongStartCount = allBullets.filter(bulletStartsWithActionVerb).length;
  const actionVerbRatio =
    allBullets.length > 0 ? strongStartCount / allBullets.length : 0;

  const quantifiedCount = Math.max(0, allBullets.length - missingMetrics.length);
  const metricRatio = allBullets.length > 0 ? quantifiedCount / allBullets.length : 0;

  const conciseCount = allBullets.filter((b) => {
    const words = b.split(/\s+/).filter(Boolean).length;
    return words >= 6 && words <= 30;
  }).length;
  const conciseRatio = allBullets.length > 0 ? conciseCount / allBullets.length : 0;

  const actionStatus =
    allBullets.length === 0
      ? 'fail'
      : weakVerbs.length === 0 && actionVerbRatio >= 0.75
        ? 'pass'
        : 'warning';

  const metricStatus =
    allBullets.length === 0
      ? 'fail'
      : quantifiedCount >= 2 && metricRatio >= 0.4
        ? 'pass'
        : quantifiedCount >= 1
          ? 'warning'
          : 'fail';

  const lengthStatus =
    allBullets.length === 0
      ? 'fail'
      : conciseRatio >= 0.75
        ? 'pass'
        : 'warning';

  return [
    {
      id: 'content-action-verbs',
      category: 'content',
      label: COPY.jobReady.rules.contentVerbs.label,
      status: actionStatus,
      weight: 35,
      earnedPoints:
        allBullets.length === 0
          ? 0
          : Math.round(Math.max(0, actionVerbRatio - weakVerbs.length * 0.1) * 35),
      message:
        allBullets.length === 0
          ? COPY.jobReady.rules.contentVerbs.empty
          : weakVerbs.length > 0
            ? COPY.jobReady.rules.contentVerbs.weak(weakVerbs.length, weakVerbs[0].weakPhrase)
            : COPY.jobReady.rules.contentVerbs.pass,
      fixTarget: 'experience',
    },
    {
      id: 'content-metrics',
      category: 'content',
      label: COPY.jobReady.rules.contentMetrics.label,
      status: metricStatus,
      weight: 40,
      earnedPoints:
        allBullets.length === 0 ? 0 : Math.round(Math.min(1, metricRatio * 1.5) * 40),
      message:
        allBullets.length === 0
          ? COPY.jobReady.rules.contentMetrics.empty
          : quantifiedCount === 0
            ? COPY.jobReady.rules.contentMetrics.none
            : COPY.jobReady.rules.contentMetrics.some(quantifiedCount, allBullets.length),
      fixTarget: 'experience',
    },
    {
      id: 'content-bullet-length',
      category: 'content',
      label: COPY.jobReady.rules.contentLength.label,
      status: lengthStatus,
      weight: 25,
      earnedPoints: allBullets.length === 0 ? 0 : Math.round(conciseRatio * 25),
      message:
        allBullets.length === 0
          ? COPY.jobReady.rules.contentLength.empty
          : conciseRatio >= 0.75
            ? COPY.jobReady.rules.contentLength.pass
            : COPY.jobReady.rules.contentLength.fail,
      fixTarget: 'experience',
    },
  ];
}
