import { COPY } from '../../../content/copy';
import type { ResumeDocument } from '../../../types/resume';
import type { AtsRuleResult } from '../types';

const PRESENT_TENSE_STARTS = new Set([
  'lead',
  'leads',
  'manage',
  'manages',
  'coordinate',
  'coordinates',
  'design',
  'designs',
  'deliver',
  'delivers',
  'administer',
  'administers',
  'teach',
  'teaches',
  'advise',
  'advises',
  'develop',
  'develops',
  'supervise',
  'supervises',
]);

export function evaluateConsistencyRules(resume: ResumeDocument): AtsRuleResult[] {
  const { data } = resume;

  // 1. Check date consistency across experience & education
  const rawDates = [
    ...data.experience.flatMap((e) => [e.startDate, e.isCurrent ? '' : e.endDate]),
    ...data.education.flatMap((e) => [e.startDate, e.isCurrent ? '' : e.endDate]),
  ]
    .map((d) => d.trim())
    .filter(Boolean);

  const formatsUsed = new Set(
    rawDates.map((d) => {
      if (/^\d{4}-\d{1,2}/.test(d)) return 'iso';
      if (/^\d{1,2}\/\d{4}$/.test(d)) return 'slash';
      if (/^\d{4}$/.test(d)) return 'year';
      return 'text';
    })
  );
  const datesConsistent = formatsUsed.size <= 1;

  // 2. Check repeated leading action verbs across experience bullets
  const leadingVerbs = data.experience
    .flatMap((e) => e.bullets)
    .map((b) =>
      b
        .trim()
        .replace(/^[^a-zA-Z]+/, '')
        .split(/\s+/)[0]
        ?.toLowerCase()
    )
    .filter((w): w is string => Boolean(w && w.length >= 3));

  const verbCounts = new Map<string, number>();
  for (const v of leadingVerbs) {
    verbCounts.set(v, (verbCounts.get(v) ?? 0) + 1);
  }
  const repeatedVerb = Array.from(verbCounts.entries()).find(([, count]) => count >= 3);

  // 3. Check tense consistency on past (non-current) roles
  const pastRolePresentTense = data.experience
    .filter((e) => !e.isCurrent)
    .some((e) =>
      e.bullets.some((b) => {
        const first = b.trim().split(/\s+/)[0]?.toLowerCase();
        return Boolean(first && PRESENT_TENSE_STARTS.has(first));
      })
    );

  return [
    {
      id: 'consistency-dates',
      category: 'consistency',
      label: COPY.jobReady.rules.consistencyDates.label,
      status: datesConsistent ? 'pass' : 'warning',
      weight: 40,
      earnedPoints: datesConsistent ? 40 : 18,
      message: datesConsistent
        ? COPY.jobReady.rules.consistencyDates.pass
        : COPY.jobReady.rules.consistencyDates.fail,
      fixTarget: 'experience',
    },
    {
      id: 'consistency-tense',
      category: 'consistency',
      label: COPY.jobReady.rules.consistencyTense.label,
      status: !pastRolePresentTense ? 'pass' : 'warning',
      weight: 30,
      earnedPoints: !pastRolePresentTense ? 30 : 12,
      message: !pastRolePresentTense
        ? COPY.jobReady.rules.consistencyTense.pass
        : COPY.jobReady.rules.consistencyTense.fail,
      fixTarget: 'experience',
    },
    {
      id: 'consistency-repetition',
      category: 'consistency',
      label: COPY.jobReady.rules.consistencyRepeat.label,
      status: !repeatedVerb ? 'pass' : 'warning',
      weight: 30,
      earnedPoints: !repeatedVerb ? 30 : 14,
      message: !repeatedVerb
        ? COPY.jobReady.rules.consistencyRepeat.pass
        : COPY.jobReady.rules.consistencyRepeat.fail(repeatedVerb[0], repeatedVerb[1]),
      fixTarget: 'experience',
    },
  ];
}
