import { getDomainPreset } from '../../data/domains';
import type { DomainId, ResumeData } from '../../types/resume';
import type {
  MissingMetricFinding,
  WeakVerbFinding,
  WritingStyleFinding,
} from './types';

export const WEAK_VERB_PATTERNS: Array<{ pattern: RegExp; phrase: string }> = [
  { pattern: /\bwas responsible for\b/i, phrase: 'was responsible for' },
  { pattern: /\bresponsible for\b/i, phrase: 'responsible for' },
  { pattern: /\bworked on\b/i, phrase: 'worked on' },
  { pattern: /\bhelped with\b/i, phrase: 'helped with' },
  { pattern: /\bhelped\b/i, phrase: 'helped' },
  { pattern: /\bassisted with\b/i, phrase: 'assisted with' },
  { pattern: /\bhandled\b/i, phrase: 'handled' },
  { pattern: /\bdealt with\b/i, phrase: 'dealt with' },
  { pattern: /\bduties included\b/i, phrase: 'duties included' },
  { pattern: /\btasked with\b/i, phrase: 'tasked with' },
  { pattern: /\bparticipated in\b/i, phrase: 'participated in' },
];

const FIRST_PERSON_REGEX = /\b(I|me|my|mine|myself|we|our|ours|us)\b/g;

const VAGUE_BUZZWORDS = [
  'hardworking',
  'hard-working',
  'team player',
  'go-getter',
  'synergy',
  'rockstar',
  'ninja',
  'guru',
  'self-starter',
  'think outside the box',
  'results-oriented',
  'detail-oriented',
  'fast learner',
  'passionate about',
];

const METRIC_REGEX =
  /\d+%|\$\d+|\d+\+|\b\d+(?:\.\d+)?\s*(?:x|years?|yrs?|months?|weeks?|days?|hours?|patients?|students?|clients?|accounts?|projects?|members?|staff|employees?|beds?|routes?|cases?|contracts?|grants?|stores?|properties|miles|volts?|amps?)\b/i;

const ACTION_EXAMPLE_BY_DOMAIN: Record<DomainId, string> = {
  general: 'Streamlined client onboarding checklists across 25 accounts, cutting turnaround time by 30%.',
  healthcare: 'Administered critical care triage for 12 high-acuity patients per shift, lowering readmissions by 18%.',
  education: 'Designed inquiry-based lab modules for 140 students, raising exam pass rates from 74% to 91%.',
  business: 'Spearheaded regional Q4 campaign across 4 markets, generating $1.2M in qualified pipeline.',
  law: 'Drafted and negotiated 85+ commercial vendor agreements valued up to $12M with zero audit exceptions.',
  creative: 'Directed packaging rebrand across 15 product SKUs, lifting retail sell-through by 28%.',
  trades: 'Installed and inspected 480V commercial switchgear across 14 sites with 0 lost-time safety incidents.',
  student: 'Analyzed survey data from 320 community respondents, identifying 3 transit routes for clinic expansion.',
  technology: 'Optimized database query indexing and caching, reducing p95 dashboard load time by 42%.',
  government: 'Administered $6.5M federal block grant portfolio across 18 municipalities with 100% compliance.',
  freelance: 'Advised 12 retainer clients on operational workflows, achieving a 94% annual renewal rate.',
};

export function getDomainActionVerbs(domain: DomainId): string[] {
  return getDomainPreset(domain).actionVerbs;
}

export function detectWeakVerbs(
  data: ResumeData,
  domain: DomainId
): WeakVerbFinding[] {
  const domainVerbs = getDomainActionVerbs(domain);
  const findings: WeakVerbFinding[] = [];

  for (const exp of data.experience) {
    const roleLabel = exp.role || exp.organization || 'Experience';
    exp.bullets.forEach((bullet, idx) => {
      const trimmed = bullet.trim();
      if (!trimmed) return;
      for (const { pattern, phrase } of WEAK_VERB_PATTERNS) {
        if (pattern.test(trimmed)) {
          findings.push({
            experienceId: exp.id,
            roleLabel,
            bulletIndex: idx,
            originalBullet: trimmed,
            weakPhrase: phrase,
            alternatives: domainVerbs.slice(0, 5),
          });
          break;
        }
      }
    });
  }

  return findings;
}

export function detectMissingMetrics(
  data: ResumeData,
  domain: DomainId
): MissingMetricFinding[] {
  const exampleFormat = ACTION_EXAMPLE_BY_DOMAIN[domain] ?? ACTION_EXAMPLE_BY_DOMAIN.general;
  const findings: MissingMetricFinding[] = [];

  for (const exp of data.experience) {
    const roleLabel = exp.role || exp.organization || 'Experience';
    exp.bullets.forEach((bullet, idx) => {
      const trimmed = bullet.trim();
      if (trimmed.length < 12) return;
      if (!METRIC_REGEX.test(trimmed)) {
        findings.push({
          experienceId: exp.id,
          roleLabel,
          bulletIndex: idx,
          originalBullet: trimmed,
          exampleFormat,
        });
      }
    });
  }

  return findings;
}

export function detectWritingStyleIssues(data: ResumeData): WritingStyleFinding[] {
  const findings: WritingStyleFinding[] = [];

  const inspectText = (
    text: string,
    location: string,
    fixTarget: WritingStyleFinding['fixTarget'],
    idPrefix: string
  ) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const pronounMatches = trimmed.match(FIRST_PERSON_REGEX);
    if (pronounMatches && pronounMatches.length > 0) {
      findings.push({
        id: `${idPrefix}-fp`,
        type: 'first-person',
        location,
        matchedText: [...new Set(pronounMatches)].join(', '),
        suggestion:
          'Remove first-person pronouns (I, my, we, our) — start directly with an action verb or role title.',
        fixTarget,
      });
    }

    const lower = trimmed.toLowerCase();
    for (const buzz of VAGUE_BUZZWORDS) {
      if (lower.includes(buzz)) {
        findings.push({
          id: `${idPrefix}-bw-${buzz}`,
          type: 'buzzword',
          location,
          matchedText: buzz,
          suggestion: `Replace vague phrase "${buzz}" with concrete evidence, credentials, or measurable outcomes.`,
          fixTarget,
        });
        break;
      }
    }

    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length > 34) {
      findings.push({
        id: `${idPrefix}-long`,
        type: 'long-sentence',
        location,
        matchedText: `${words.length} words`,
        suggestion:
          'Break this into 1–2 crisp lines (under ~28 words) so both ATS parsers and hiring managers scan it quickly.',
        fixTarget,
      });
    }
  };

  if (data.summary.trim()) {
    inspectText(data.summary, 'Summary / Objective', 'summary', 'sum');
  }

  data.experience.forEach((exp, eIdx) => {
    exp.bullets.forEach((bullet, bIdx) => {
      inspectText(
        bullet,
        `${exp.role || 'Experience'} (bullet ${bIdx + 1})`,
        'experience',
        `exp-${eIdx}-${bIdx}`
      );
    });
  });

  return findings;
}

export function bulletStartsWithActionVerb(bullet: string): boolean {
  const firstWord = bullet
    .trim()
    .replace(/^[^a-zA-Z]+/, '')
    .split(/\s+/)[0]
    ?.toLowerCase();
  if (!firstWord) return false;
  const weakStarts = new Set([
    'i',
    'my',
    'we',
    'our',
    'was',
    'were',
    'responsible',
    'helped',
    'worked',
    'assisted',
    'duties',
    'tasked',
    'handled',
    'dealt',
  ]);
  return !weakStarts.has(firstWord) && firstWord.length >= 3;
}
