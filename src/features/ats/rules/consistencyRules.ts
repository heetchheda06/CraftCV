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
      label: 'Consistent date entry formats',
      status: datesConsistent ? 'pass' : 'warning',
      weight: 40,
      earnedPoints: datesConsistent ? 40 : 18,
      message: datesConsistent
        ? 'All dates follow a uniform format.'
        : 'Mixed date styles detected (e.g., YYYY-MM mixed with text or year-only). Use YYYY-MM consistently.',
      fixTarget: 'experience',
    },
    {
      id: 'consistency-tense',
      category: 'consistency',
      label: 'Verb tense matches active vs. past roles',
      status: !pastRolePresentTense ? 'pass' : 'warning',
      weight: 30,
      earnedPoints: !pastRolePresentTense ? 30 : 12,
      message: !pastRolePresentTense
        ? 'Past roles use consistent past-tense phrasing.'
        : 'A completed past role starts with present tense (e.g., "Lead", "Manage"). Use past tense for prior jobs.',
      fixTarget: 'experience',
    },
    {
      id: 'consistency-repetition',
      category: 'consistency',
      label: 'Varied action vocabulary',
      status: !repeatedVerb ? 'pass' : 'warning',
      weight: 30,
      earnedPoints: !repeatedVerb ? 30 : 14,
      message: !repeatedVerb
        ? 'Good variety of opening verbs across bullets.'
        : `The verb "${repeatedVerb[0]}" starts ${repeatedVerb[1]} bullets—vary your phrasing for stronger impact.`,
      fixTarget: 'experience',
    },
  ];
}
