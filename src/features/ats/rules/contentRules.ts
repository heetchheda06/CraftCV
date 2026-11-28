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
      label: 'Strong action verbs',
      status: actionStatus,
      weight: 35,
      earnedPoints:
        allBullets.length === 0
          ? 0
          : Math.round(Math.max(0, actionVerbRatio - weakVerbs.length * 0.1) * 35),
      message:
        allBullets.length === 0
          ? 'Add descriptive bullet points to your experience entries.'
          : weakVerbs.length > 0
            ? `Found ${weakVerbs.length} weak phrase(s) like "${weakVerbs[0].weakPhrase}". Replace with strong domain action verbs.`
            : 'Bullets begin with clear, active verbs.',
      fixTarget: 'experience',
    },
    {
      id: 'content-metrics',
      category: 'content',
      label: 'Quantified outcomes & numbers',
      status: metricStatus,
      weight: 40,
      earnedPoints:
        allBullets.length === 0 ? 0 : Math.round(Math.min(1, metricRatio * 1.5) * 40),
      message:
        allBullets.length === 0
          ? 'Add measurable achievements once you add experience bullets.'
          : quantifiedCount === 0
            ? 'No numbers, percentages, or counts found in bullets. Add measurable impact where possible.'
            : `${quantifiedCount} of ${allBullets.length} bullets include numbers or measurable outcomes.`,
      fixTarget: 'experience',
    },
    {
      id: 'content-bullet-length',
      category: 'content',
      label: 'Concise 1–2 line bullets',
      status: lengthStatus,
      weight: 25,
      earnedPoints: allBullets.length === 0 ? 0 : Math.round(conciseRatio * 25),
      message:
        allBullets.length === 0
          ? 'Write 2–4 concise bullets per role.'
          : conciseRatio >= 0.75
            ? 'Bullets are scannable and appropriately sized (6–30 words).'
            : 'Some bullets are very short (<6 words) or run over 2 lines (>30 words). Aim for 1–2 crisp lines.',
      fixTarget: 'experience',
    },
  ];
}
