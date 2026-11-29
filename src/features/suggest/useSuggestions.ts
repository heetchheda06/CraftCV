import { useEffect, useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import { useResumeStore } from '../../store/useResumeStore';
import type { DomainId, ResumeDocument } from '../../types/resume';
import fieldsDict from './dictionaries/fields.json';
import sharedDict from './dictionaries/shared.json';

export type SuggestCategory =
  | 'jobTitle'
  | 'skill'
  | 'degree'
  | 'school'
  | 'company'
  | 'certification'
  | 'language';

interface FieldEntrySet {
  jobTitles: string[];
  skills: string[];
  certifications: string[];
  companies: string[];
}

const FIELDS = fieldsDict as Record<string, FieldEntrySet>;
const USAGE_KEY = 'craftcv:suggest-usage';

function readUsageMap(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(USAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, number>) : {};
  } catch {
    return {};
  }
}

export function recordSuggestionUsage(category: SuggestCategory, value: string): void {
  const trimmed = value.trim();
  if (!trimmed || typeof window === 'undefined') return;
  try {
    const map = readUsageMap();
    const key = `${category}:${trimmed.toLowerCase()}`;
    map[key] = (map[key] ?? 0) + 1;
    window.localStorage.setItem(USAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage errors
  }
}

function collectHistoryItems(resumes: ResumeDocument[], category: SuggestCategory): string[] {
  const found: string[] = [];
  for (const doc of resumes) {
    const { data } = doc;
    switch (category) {
      case 'jobTitle':
        if (data.personalInfo.headline) found.push(data.personalInfo.headline);
        for (const e of data.experience) if (e.role) found.push(e.role);
        break;
      case 'company':
        for (const e of data.experience) if (e.organization) found.push(e.organization);
        break;
      case 'degree':
        for (const edu of data.education) if (edu.degree) found.push(edu.degree);
        break;
      case 'school':
        for (const edu of data.education) if (edu.institution) found.push(edu.institution);
        break;
      case 'skill':
        for (const g of data.skills) found.push(...g.items);
        break;
      case 'certification':
        for (const c of data.certifications) if (c.name) found.push(c.name);
        break;
      case 'language':
        for (const l of data.languages) if (l.language) found.push(l.language);
        break;
    }
  }
  return found;
}

export function getCandidatePool(
  category: SuggestCategory,
  domain: DomainId,
  resumes: ResumeDocument[]
): string[] {
  const field = FIELDS[domain] ?? FIELDS.general;
  const allFields = Object.values(FIELDS);

  let primary: string[] = [];
  let secondary: string[] = [];

  switch (category) {
    case 'jobTitle':
      primary = field.jobTitles;
      secondary = allFields.flatMap((f) => f.jobTitles);
      break;
    case 'skill':
      primary = [...field.skills, ...sharedDict.softSkills];
      secondary = allFields.flatMap((f) => f.skills);
      break;
    case 'certification':
      primary = field.certifications;
      secondary = allFields.flatMap((f) => f.certifications);
      break;
    case 'company':
      primary = field.companies;
      secondary = allFields.flatMap((f) => f.companies);
      break;
    case 'degree':
      primary = sharedDict.degrees;
      break;
    case 'school':
      primary = sharedDict.schools;
      break;
    case 'language':
      primary = sharedDict.languages;
      break;
  }

  const history = collectHistoryItems(resumes, category);
  const usage = readUsageMap();

  const seen = new Set<string>();
  const merged: string[] = [];
  for (const item of [...history, ...primary, ...secondary]) {
    const clean = item.trim();
    if (!clean) continue;
    const low = clean.toLowerCase();
    if (!seen.has(low)) {
      seen.add(low);
      merged.push(clean);
    }
  }

  // Boost locally used items to the top
  return merged.sort((a, b) => {
    const ua = usage[`${category}:${a.toLowerCase()}`] ?? 0;
    const ub = usage[`${category}:${b.toLowerCase()}`] ?? 0;
    return ub - ua;
  });
}

export function getSuggestedSkillsForTitles(
  titles: string[],
  domain: DomainId,
  existingSkills: string[]
): string[] {
  const field = FIELDS[domain] ?? FIELDS.general;
  const existingSet = new Set(existingSkills.map((s) => s.toLowerCase()));
  const titleText = titles.join(' ').toLowerCase();

  // Pick skills from matching field or any field whose job titles match user's titles
  const extraFromTitle: string[] = [];
  for (const entry of Object.values(FIELDS)) {
    if (entry.jobTitles.some((jt) => titleText.includes(jt.toLowerCase().split(' ')[0]))) {
      extraFromTitle.push(...entry.skills);
    }
  }

  const combined = [...field.skills, ...extraFromTitle, ...sharedDict.softSkills];
  const unique: string[] = [];
  const seen = new Set<string>();
  for (const s of combined) {
    const low = s.toLowerCase();
    if (!existingSet.has(low) && !seen.has(low)) {
      seen.add(low);
      unique.push(s);
    }
  }
  return unique.slice(0, 8);
}

export function useSuggestions(
  category: SuggestCategory,
  query: string,
  domain: DomainId,
  limit = 6
): string[] {
  const resumes = useResumeStore((s) => s.resumes);
  const [debouncedQuery, setDebouncedQuery] = useState(query);

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQuery(query), 150);
    return () => clearTimeout(t);
  }, [query]);

  const pool = useMemo(
    () => getCandidatePool(category, domain, resumes),
    [category, domain, resumes]
  );

  const fuse = useMemo(
    () =>
      new Fuse(pool, {
        threshold: 0.38,
        ignoreLocation: true,
        minMatchCharLength: 1,
      }),
    [pool]
  );

  return useMemo(() => {
    const q = debouncedQuery.trim();
    if (!q) return pool.slice(0, limit);
    return fuse
      .search(q, { limit })
      .map((r) => r.item)
      .filter((item) => item.toLowerCase() !== q.toLowerCase());
  }, [debouncedQuery, fuse, pool, limit]);
}
