import type { DomainId, ResumeData } from '../../types/resume';
import { getAllKnownTerms, getDomainDictionary } from './domainDictionaries';
import type { KeywordMatchItem, KeywordMatchResult } from './types';

/**
 * General English & job-posting filler stop words (domain-agnostic).
 */
export const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'being', 'by', 'can', 'could',
  'do', 'does', 'doing', 'done', 'for', 'from', 'had', 'has', 'have', 'having',
  'he', 'her', 'here', 'hers', 'herself', 'him', 'himself', 'his', 'how',
  'i', 'if', 'in', 'into', 'is', 'it', 'its', 'itself', 'just', 'may', 'me',
  'might', 'more', 'most', 'must', 'my', 'myself', 'no', 'nor', 'not', 'of',
  'off', 'on', 'once', 'only', 'or', 'other', 'our', 'ours', 'ourselves', 'out',
  'over', 'own', 'same', 'she', 'should', 'so', 'some', 'such', 'than', 'that',
  'the', 'their', 'theirs', 'them', 'themselves', 'then', 'there', 'these',
  'they', 'this', 'those', 'through', 'to', 'too', 'under', 'until', 'up',
  'very', 'was', 'we', 'were', 'what', 'when', 'where', 'which', 'while', 'who',
  'whom', 'why', 'will', 'with', 'would', 'you', 'your', 'yours', 'yourself',
  // Common job-ad boilerplate words
  'about', 'above', 'across', 'additional', 'ability', 'able', 'all', 'also',
  'applicant', 'applicants', 'application', 'apply', 'based', 'benefits', 'best',
  'both', 'candidate', 'candidates', 'company', 'competitive', 'consider',
  'currently', 'day', 'days', 'degree', 'demonstrated', 'department',
  'description', 'desired', 'duties', 'effectively', 'email', 'employee',
  'employees', 'employer', 'employment', 'ensure', 'environment', 'equal',
  'essential', 'etc', 'excellent', 'experience', 'experienced', 'fast', 'field',
  'following', 'full', 'full-time', 'function', 'functions', 'good', 'great',
  'help', 'high', 'highly', 'hiring', 'ideal', 'including', 'include',
  'includes', 'individual', 'individuals', 'industry', 'information', 'job',
  'join', 'key', 'knowledge', 'level', 'looking', 'maintain', 'making', 'many',
  'member', 'members', 'minimum', 'month', 'months', 'need', 'needed', 'needs',
  'new', 'one', 'opportunity', 'organization', 'part', 'part-time', 'perform',
  'performing', 'person', 'plus', 'position', 'preferred', 'prepare', 'provide',
  'providing', 'qualified', 'qualifications', 'related', 'relevant', 'required',
  'requirements', 'requires', 'responsibilities', 'responsibility', 'responsible',
  'resume', 'role', 'roles', 'salary', 'seeking', 'selected', 'service',
  'services', 'several', 'skill', 'skills', 'strong', 'successful', 'support',
  'supporting', 'tasks', 'team', 'teams', 'time', 'understand', 'understanding',
  'using', 'various', 'well', 'within', 'without', 'work', 'working', 'works',
  'year', 'years',
]);

export function tokenizeText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[^a-z0-9+#&/.\-\s]/g, ' ')
    .split(/\s+/)
    .map((t) => t.replace(/^[.,\-/]+|[.,\-/]+$/g, ''))
    .filter((t) => t.length >= 2 && !/^\d+$/.test(t));
}

function normalizeStem(word: string): string {
  if (word.length <= 4) return word;
  if (word.endsWith('ies')) return word.slice(0, -3) + 'y';
  if (word.endsWith('ing')) return word.slice(0, -3);
  if (word.endsWith('ied')) return word.slice(0, -3) + 'y';
  if (word.endsWith('ed') && !word.endsWith('eed')) return word.slice(0, -2);
  if (word.endsWith('s') && !word.endsWith('ss')) return word.slice(0, -1);
  return word;
}

export function buildResumePlainCorpus(data: ResumeData): string {
  const parts: string[] = [
    data.personalInfo.fullName,
    data.personalInfo.headline,
    data.summary,
    ...data.experience.flatMap((e) => [e.role, e.organization, e.location, ...e.bullets]),
    ...data.education.flatMap((e) => [e.degree, e.institution, e.gpaOrHonors, e.details]),
    ...data.skills.flatMap((g) => [g.category, ...g.items]),
    ...data.projects.flatMap((p) => [p.title, p.roleOrContext, p.description, ...p.highlights]),
    ...data.certifications.flatMap((c) => [c.name, c.issuer, c.credentialId]),
    ...data.awards.flatMap((a) => [a.title, a.issuer, a.description]),
    ...data.languages.map((l) => `${l.language} ${l.proficiency}`),
    ...data.volunteering.flatMap((v) => [v.role, v.organization, v.description]),
    ...data.publications.flatMap((p) => [p.title, p.venue, p.summary]),
    ...data.hobbies,
    ...data.customSections.flatMap((cs) => [
      cs.sectionTitle,
      ...cs.entries.flatMap((en) => [en.title, en.subtitle, en.description]),
    ]),
  ];
  return parts.filter(Boolean).join(' \n ');
}

function resumeContainsTerm(
  term: string,
  corpusLower: string,
  corpusStemSet: Set<string>
): boolean {
  const lowerTerm = term.toLowerCase();
  if (lowerTerm.includes(' ')) {
    if (corpusLower.includes(lowerTerm)) return true;
    // Check if every non-stop word in the phrase appears via stem
    const phraseTokens = tokenizeText(lowerTerm).filter((t) => !STOP_WORDS.has(t));
    if (phraseTokens.length >= 2) {
      return phraseTokens.every(
        (tok) => corpusLower.includes(tok) || corpusStemSet.has(normalizeStem(tok))
      );
    }
    return false;
  }

  const escaped = lowerTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exactRegex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
  if (exactRegex.test(corpusLower)) return true;
  return corpusStemSet.has(normalizeStem(lowerTerm));
}

/**
 * Extracts ranked keywords and phrases from a job description using client-side
 * tokenization, stop-word filtering, n-grams (1-3 words), TF-IDF style weighting,
 * and cross-domain skills/credentials dictionaries.
 */
export function extractJobKeywords(
  jobDescription: string,
  domain: DomainId,
  maxKeywords = 24
): KeywordMatchItem[] {
  const trimmed = jobDescription.trim();
  if (!trimmed) return [];

  const lowerJd = trimmed.toLowerCase();
  const domainDict = getDomainDictionary(domain);
  const allKnown = getAllKnownTerms();

  const domainSkills = new Set(domainDict.skills.map((s) => s.toLowerCase()));
  const domainCredentials = new Set(domainDict.credentials.map((c) => c.toLowerCase()));

  const candidates = new Map<string, { score: number; category: KeywordMatchItem['category'] }>();

  const addScore = (
    rawTerm: string,
    score: number,
    category: KeywordMatchItem['category']
  ) => {
    const term = rawTerm.trim().toLowerCase();
    if (term.length < 2) return;
    const prev = candidates.get(term);
    if (!prev) {
      candidates.set(term, { score, category });
    } else {
      candidates.set(term, {
        score: prev.score + score,
        category: prev.category === 'credential' ? 'credential' : category,
      });
    }
  };

  // 1. Dictionary phrase matching across chosen domain + general cross-domain terms
  for (const cred of allKnown.credentials) {
    const escaped = cred.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(lowerJd)) {
      const boost = domainCredentials.has(cred) ? 6.5 : 5.0;
      addScore(cred, boost, 'credential');
    }
  }

  for (const skill of allKnown.skills) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i').test(lowerJd)) {
      const boost = domainSkills.has(skill) ? 5.5 : 4.2;
      addScore(skill, boost, 'skill');
    }
  }

  // 2. Client-side TF-IDF style n-gram extraction (unigrams + bigrams)
  const tokens = tokenizeText(trimmed);
  const totalTokens = Math.max(1, tokens.length);
  const unigramFreq = new Map<string, number>();
  const bigramFreq = new Map<string, number>();

  for (let i = 0; i < tokens.length; i++) {
    const w1 = tokens[i];
    if (!STOP_WORDS.has(w1) && w1.length >= 3) {
      unigramFreq.set(w1, (unigramFreq.get(w1) ?? 0) + 1);
    }

    if (i + 1 < tokens.length) {
      const w2 = tokens[i + 1];
      if (!STOP_WORDS.has(w1) && !STOP_WORDS.has(w2) && w1.length >= 2 && w2.length >= 2) {
        const bg = `${w1} ${w2}`;
        bigramFreq.set(bg, (bigramFreq.get(bg) ?? 0) + 1);
      }
    }
  }

  for (const [bg, count] of bigramFreq.entries()) {
    if (count >= 1) {
      // Multi-word phrases carry higher specificity (IDF boost)
      const tf = count / totalTokens;
      const phraseScore = (count >= 2 ? 4.4 : 2.6) + tf * 25;
      addScore(bg, phraseScore, 'phrase');
    }
  }

  for (const [ug, count] of unigramFreq.entries()) {
    // Skip single words already well represented by a higher-scoring matched phrase
    const coveredByMulti = Array.from(candidates.keys()).some(
      (k) => k.includes(' ') && k.split(' ').includes(ug) && (candidates.get(k)?.score ?? 0) >= 4
    );
    if (coveredByMulti && count < 3) continue;

    const tf = count / totalTokens;
    const isUpperAcronym = new RegExp(`\\b${ug.toUpperCase()}\\b`).test(trimmed);
    const idfProxy = isUpperAcronym ? 2.4 : ug.length >= 7 ? 1.8 : 1.3;
    const score = count * idfProxy + tf * 18;
    if (score >= 2.2) {
      addScore(ug, score, 'keyword');
    }
  }

  return Array.from(candidates.entries())
    .sort((a, b) => b[1].score - a[1].score)
    .slice(0, maxKeywords)
    .map(([term, meta]) => ({
      term,
      weight: Math.round(meta.score * 10) / 10,
      category: meta.category,
    }));
}

export function matchJobKeywords(
  data: ResumeData,
  jobDescription: string,
  domain: DomainId
): KeywordMatchResult {
  const trimmedJd = jobDescription.trim();
  if (!trimmedJd) {
    return {
      hasJobDescription: false,
      matchPercentage: 0,
      matched: [],
      missing: [],
      totalExtracted: 0,
    };
  }

  const extracted = extractJobKeywords(trimmedJd, domain);
  if (extracted.length === 0) {
    return {
      hasJobDescription: true,
      matchPercentage: 100,
      matched: [],
      missing: [],
      totalExtracted: 0,
    };
  }

  const corpus = buildResumePlainCorpus(data);
  const corpusLower = corpus.toLowerCase();
  const corpusStemSet = new Set(tokenizeText(corpus).map(normalizeStem));

  const matched: KeywordMatchItem[] = [];
  const missing: KeywordMatchItem[] = [];

  let totalWeight = 0;
  let matchedWeight = 0;

  for (const item of extracted) {
    totalWeight += item.weight;
    if (resumeContainsTerm(item.term, corpusLower, corpusStemSet)) {
      matched.push(item);
      matchedWeight += item.weight;
    } else {
      missing.push(item);
    }
  }

  const matchPercentage =
    totalWeight > 0 ? Math.round((matchedWeight / totalWeight) * 100) : 0;

  return {
    hasJobDescription: true,
    matchPercentage,
    matched,
    missing,
    totalExtracted: extracted.length,
  };
}
