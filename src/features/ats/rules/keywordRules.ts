import { COPY } from '../../../content/copy';
import type { AtsRuleResult, KeywordMatchResult } from '../types';

export function evaluateKeywordRules(keywordMatch: KeywordMatchResult): AtsRuleResult[] {
  if (!keywordMatch.hasJobDescription) {
    return [
      {
        id: 'keywords-pending-jd',
        category: 'keywords',
        label: COPY.jobReady.rules.keywordsPending.label,
        status: 'warning',
        weight: 100,
        earnedPoints: 100,
        message: COPY.jobReady.rules.keywordsPending.message,
      },
    ];
  }

  const pct = keywordMatch.matchPercentage;
  const status = pct >= 70 ? 'pass' : pct >= 45 ? 'warning' : 'fail';

  const topMissing = keywordMatch.missing
    .slice(0, 4)
    .map((k) => k.term)
    .join(', ');

  return [
    {
      id: 'keywords-match-rate',
      category: 'keywords',
      label: COPY.jobReady.rules.keywordsMatch.label,
      status,
      weight: 100,
      earnedPoints: pct,
      message:
        status === 'pass'
          ? COPY.jobReady.rules.keywordsMatch.pass(
              pct,
              keywordMatch.matched.length,
              keywordMatch.totalExtracted
            )
          : COPY.jobReady.rules.keywordsMatch.fail(
              pct,
              keywordMatch.matched.length,
              keywordMatch.totalExtracted,
              topMissing
            ),
      fixTarget: 'skills',
    },
  ];
}
