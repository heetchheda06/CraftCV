import type { AtsRuleResult, KeywordMatchResult } from '../types';

export function evaluateKeywordRules(keywordMatch: KeywordMatchResult): AtsRuleResult[] {
  if (!keywordMatch.hasJobDescription) {
    return [
      {
        id: 'keywords-pending-jd',
        category: 'keywords',
        label: 'Target job description',
        status: 'warning',
        weight: 100,
        earnedPoints: 100,
        message: 'Paste a job description to unlock tailored keyword match scoring.',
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
      label: 'Job description keyword alignment',
      status,
      weight: 100,
      earnedPoints: pct,
      message:
        status === 'pass'
          ? `Strong ${pct}% match (${keywordMatch.matched.length}/${keywordMatch.totalExtracted} extracted keywords found).`
          : `Matched ${pct}% (${keywordMatch.matched.length}/${keywordMatch.totalExtracted} keywords). Missing high-impact terms: ${topMissing || 'none'}.`,
      fixTarget: 'skills',
    },
  ];
}
