import { getDomainPreset } from '../../data/domains';
import type { DomainId } from '../../types/resume';

export type CareerLevel = 'student' | 'early' | 'senior';
export type BulletQuickAction = 'shorten' | 'numbers' | 'stronger' | 'simpler';

const WEAK_OPENINGS: Array<{ pattern: RegExp; replacement: string }> = [
  { pattern: /^(?:i\s+)?was\s+responsible\s+for\s+/i, replacement: '' },
  { pattern: /^(?:i\s+)?responsible\s+for\s+/i, replacement: '' },
  { pattern: /^(?:i\s+)?worked\s+on\s+/i, replacement: '' },
  { pattern: /^(?:i\s+)?helped\s+(?:with\s+)?/i, replacement: 'Supported ' },
  { pattern: /^(?:i\s+)?assisted\s+(?:with\s+)?/i, replacement: 'Supported ' },
  { pattern: /^(?:i\s+)?handled\s+/i, replacement: 'Managed ' },
  { pattern: /^(?:i\s+)?dealt\s+with\s+/i, replacement: 'Resolved ' },
  { pattern: /^(?:i\s+)?did\s+/i, replacement: 'Completed ' },
  { pattern: /^(?:i\s+)?looked\s+after\s+/i, replacement: 'Cared for ' },
  { pattern: /^(?:i\s+|we\s+|my\s+|our\s+)/i, replacement: '' },
];

const SIMPLER_WORDS: Array<[RegExp, string]> = [
  [/\butilized\b/gi, 'used'],
  [/\bleveraged\b/gi, 'used'],
  [/\bfacilitated\b/gi, 'ran'],
  [/\bspearheaded\b/gi, 'led'],
  [/\bcollaborated with\b/gi, 'worked with'],
  [/\bimplemented\b/gi, 'set up'],
  [/\boptimized\b/gi, 'improved'],
  [/\badministered\b/gi, 'managed'],
  [/\bdemonstrated\b/gi, 'showed'],
  [/\bstrategized\b/gi, 'planned'],
  [/\bconceptualized\b/gi, 'created'],
];

function cleanSentence(raw: string): string {
  let text = raw.trim().replace(/\s{2,}/g, ' ');
  text = text.replace(/\b(I|me|my|mine|we|our|ours)\b/gi, '').replace(/\s{2,}/g, ' ').trim();
  for (const { pattern, replacement } of WEAK_OPENINGS) {
    if (pattern.test(text)) {
      text = text.replace(pattern, replacement).trim();
      break;
    }
  }
  if (!text) return '';
  text = text.charAt(0).toUpperCase() + text.slice(1);
  if (!/[.!?]$/.test(text)) text += '.';
  return text;
}

export function limitWords(text: string, maxWords = 24): string {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length <= maxWords) return text.trim();
  const sliced = words.slice(0, maxWords).join(' ').replace(/[,;:-]+$/, '');
  return /[.!?]$/.test(sliced) ? sliced : `${sliced}.`;
}

export function generateOfflineBulletOptions(
  plainInput: string,
  domain: DomainId,
  level: CareerLevel
): string[] {
  const cleaned = cleanSentence(plainInput);
  if (!cleaned) return [];

  const body = cleaned.replace(/[.!?]+$/, '');
  const lowerBody = body.charAt(0).toLowerCase() + body.slice(1);
  const verbs = getDomainPreset(domain).actionVerbs;

  const v1 = level === 'senior' ? verbs[0] ?? 'Led' : level === 'student' ? 'Supported' : verbs[1] ?? 'Managed';
  const v2 = verbs[2] ?? 'Coordinated';
  const v3 = verbs[3] ?? 'Improved';

  const startsWithVerb = verbs.some((v) =>
    body.toLowerCase().startsWith(v.toLowerCase())
  );

  const opt1 = limitWords(
    startsWithVerb ? `${body}.` : `${v1} ${lowerBody}.`,
    24
  );
  const opt2 = limitWords(
    `${v2} ${lowerBody}, keeping [number] daily tasks on track.`,
    24
  );
  const opt3 = limitWords(
    `${v3} ${lowerBody} to support team goals and steady results.`,
    24
  );

  return Array.from(new Set([opt1, opt2, opt3]));
}

export function applyOfflineQuickEdit(
  bullet: string,
  action: BulletQuickAction,
  domain: DomainId,
  numberAnswer?: string
): string {
  const trimmed = bullet.trim();
  if (!trimmed) return '';

  if (action === 'shorten') {
    const noFillers = trimmed
      .replace(/\b(in order to|successfully|effectively|various|numerous|responsibilities included)\b/gi, '')
      .replace(/\s{2,}/g, ' ')
      .trim();
    return limitWords(cleanSentence(noFillers), 16);
  }

  if (action === 'numbers') {
    const detail = numberAnswer?.trim() || '[number]';
    const base = trimmed.replace(/[.!?]+$/, '');
    if (base.includes('[number]')) {
      return limitWords(`${base.replace(/\[number\]/g, detail)}.`, 25);
    }
    return limitWords(`${base} (${detail}).`, 25);
  }

  if (action === 'stronger') {
    const verbs = getDomainPreset(domain).actionVerbs;
    const cleaned = cleanSentence(trimmed).replace(/[.!?]+$/, '');
    const firstWord = cleaned.split(/\s+/)[0] ?? '';
    const hasStrong = verbs.some((v) => v.toLowerCase() === firstWord.toLowerCase());
    if (hasStrong) return limitWords(`${cleaned}.`, 24);
    const rest = cleaned.replace(/^[A-Za-z]+\s+/, '');
    const nextVerb = verbs[0] ?? 'Led';
    return limitWords(`${nextVerb} ${rest || cleaned.toLowerCase()}.`, 24);
  }

  // 'simpler'
  let simple = trimmed;
  for (const [pattern, repl] of SIMPLER_WORDS) {
    simple = simple.replace(pattern, repl);
  }
  return limitWords(cleanSentence(simple), 24);
}
