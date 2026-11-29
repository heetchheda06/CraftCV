import type {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  ResumeData,
} from '../../types/resume';

type DetectedSection =
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'certifications'
  | 'languages'
  | 'projects'
  | 'awards';

const HEADING_MAP: Array<{ section: DetectedSection; patterns: RegExp[] }> = [
  {
    section: 'summary',
    patterns: [
      /^(?:professional\s+)?summary$/i,
      /^career\s+objective$/i,
      /^objective$/i,
      /^about(?:\s+me)?$/i,
      /^profile$/i,
    ],
  },
  {
    section: 'experience',
    patterns: [
      /^(?:work|professional|employment|career)\s+(?:experience|history)$/i,
      /^experience$/i,
      /^employment$/i,
      /^work\s+background$/i,
    ],
  },
  {
    section: 'education',
    patterns: [
      /^education(?:\s+&\s+training)?$/i,
      /^academic\s+(?:background|history|qualifications)$/i,
      /^qualifications$/i,
      /^training$/i,
    ],
  },
  {
    section: 'skills',
    patterns: [
      /^(?:core|key|technical|clinical|relevant)?\s*(?:skills|competencies)(?:\s+&\s+(?:skills|competencies))?$/i,
      /^areas\s+of\s+expertise$/i,
    ],
  },
  {
    section: 'certifications',
    patterns: [
      /^certifications?(?:\s+&\s+licenses?)?$/i,
      /^licenses?(?:\s+&\s+certifications?)?$/i,
      /^credentials$/i,
      /^certificates$/i,
    ],
  },
  {
    section: 'languages',
    patterns: [/^languages?$/i],
  },
  {
    section: 'projects',
    patterns: [/^(?:key\s+)?projects(?:\s+&\s+portfolios?)?$/i, /^portfolio$/i],
  },
  {
    section: 'awards',
    patterns: [
      /^(?:awards|honors|achievements)(?:\s+&\s+(?:awards|honors|recognitions?))?$/i,
    ],
  },
];

function matchHeading(line: string): DetectedSection | null {
  const cleaned = line
    .replace(/[:|•\-–—_]+$/g, '')
    .replace(/^[•\-–—|]+\s*/, '')
    .trim();
  if (!cleaned || cleaned.length > 48) return null;
  for (const group of HEADING_MAP) {
    if (group.patterns.some((p) => p.test(cleaned))) {
      return group.section;
    }
  }
  return null;
}

const DATE_RANGE_REGEX =
  /((?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4}-\d{1,2}|\d{4})\s*(?:[-–—to]+)\s*(Present|Current|Now|(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)[a-z]*\.?\s+\d{4}|\d{1,2}\/\d{4}|\d{4}-\d{1,2}|\d{4})/i;

const SINGLE_YEAR_REGEX = /\b(19\d{2}|20\d{2})\b/;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
const PHONE_REGEX = /(?:\+?\d{1,3}[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/;
const LINKEDIN_REGEX = /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/in\/[\w-]+/i;
const GITHUB_REGEX = /(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-]+/i;
const URL_REGEX = /(?:https?:\/\/)?(?:www\.)?[a-zA-Z0-9-]+\.[a-z]{2,}(?:\/[^\s,|]*)?/i;

function isBulletLine(line: string): boolean {
  return /^(?:[•·▪▸‣◦*-]|\d+[.)])\s+/.test(line.trim());
}

function stripBullet(line: string): string {
  return line.trim().replace(/^(?:[•·▪▸‣◦*-]|\d+[.)])\s+/, '').trim();
}

function makeId(prefix: string, idx: number): string {
  return `${prefix}-imp-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

function parseExperienceLines(lines: string[]): ExperienceItem[] {
  const items: ExperienceItem[] = [];
  let current: ExperienceItem | null = null;

  const pushCurrent = () => {
    if (current && (current.role || current.organization || current.bullets.length > 0)) {
      items.push(current);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    if (isBulletLine(line)) {
      const text = stripBullet(line);
      if (!current) {
        current = {
          id: makeId('exp', items.length),
          role: '',
          organization: '',
          location: '',
          startDate: '',
          endDate: '',
          isCurrent: false,
          bullets: [text],
        };
      } else {
        current.bullets.push(text);
      }
      continue;
    }

    const dateMatch = line.match(DATE_RANGE_REGEX);
    if (dateMatch) {
      const beforeDate = line.slice(0, dateMatch.index).replace(/[|•\-–—,]+$/g, '').trim();
      const startDate = dateMatch[1].trim();
      const endRaw = dateMatch[2].trim();
      const isCurrent = /^(?:present|current|now)$/i.test(endRaw);
      const endDate = isCurrent ? '' : endRaw;

      // If current has no dates yet and no bullets, attach to current; otherwise start a new entry
      if (current && !current.startDate && current.bullets.length === 0) {
        if (beforeDate) {
          if (!current.role) {
            current.role = beforeDate;
          } else if (!current.organization) {
            current.organization = beforeDate;
          }
        }
        current.startDate = startDate;
        current.endDate = endDate;
        current.isCurrent = isCurrent;
      } else {
        pushCurrent();
        const parts = beforeDate.split(/\s*[|@–—-]\s*|\s+at\s+/i).filter(Boolean);
        current = {
          id: makeId('exp', items.length),
          role: parts[0] ?? beforeDate,
          organization: parts[1] ?? '',
          location: parts[2] ?? '',
          startDate,
          endDate,
          isCurrent,
          bullets: [],
        };
      }
      continue;
    }

    // Non-bullet line without dates: could be a new role/company header if previous already has bullets
    if (!current || current.bullets.length > 0) {
      pushCurrent();
      const parts = line.split(/\s*[|@–—]\s*|\s+-\s+|\s+at\s+/i).filter(Boolean);
      current = {
        id: makeId('exp', items.length),
        role: parts[0] ?? line,
        organization: parts[1] ?? '',
        location: parts[2] ?? '',
        startDate: '',
        endDate: '',
        isCurrent: false,
        bullets: [],
      };
    } else if (!current.organization) {
      const parts = line.split(/\s*[|,]\s*/).filter(Boolean);
      current.organization = parts[0] ?? line;
      if (parts[1] && !current.location) current.location = parts[1];
    } else {
      current.bullets.push(line);
    }
  }

  pushCurrent();
  return items;
}

function parseEducationLines(lines: string[]): EducationItem[] {
  const items: EducationItem[] = [];
  let current: EducationItem | null = null;

  const pushCurrent = () => {
    if (current && (current.degree || current.institution)) {
      items.push(current);
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;

    const dateMatch = line.match(DATE_RANGE_REGEX);
    const yearMatch = !dateMatch ? line.match(SINGLE_YEAR_REGEX) : null;
    const cleanText = stripBullet(
      dateMatch
        ? line.slice(0, dateMatch.index).replace(/[|•\-–—,]+$/g, '').trim()
        : line
    );

    const looksLikeDegree =
      /\b(b\.?s\.?|b\.?a\.?|b\.?ed\.?|b\.?b\.?a\.?|b\.?f\.?a\.?|bsn|m\.?s\.?|m\.?a\.?|m\.?ed\.?|mba|mpa|j\.?d\.?|m\.?d\.?|ph\.?d\.?|associate|bachelor|master|doctor|diploma|apprenticeship|certificate|ged|high school)\b/i.test(
        cleanText
      );

    if (!current || (looksLikeDegree && current.degree)) {
      pushCurrent();
      const parts = cleanText.split(/\s*[|–—-]\s*|\s+at\s+/i).filter(Boolean);
      current = {
        id: makeId('edu', items.length),
        degree: parts[0] ?? cleanText,
        institution: parts[1] ?? '',
        location: '',
        startDate: dateMatch ? dateMatch[1].trim() : '',
        endDate: dateMatch
          ? /^(?:present|current|now)$/i.test(dateMatch[2])
            ? ''
            : dateMatch[2].trim()
          : yearMatch
            ? yearMatch[1]
            : '',
        isCurrent: dateMatch ? /^(?:present|current|now)$/i.test(dateMatch[2]) : false,
        gpaOrHonors: '',
        details: '',
      };
    } else if (!current.institution) {
      const parts = cleanText.split(/\s*[|,]\s*/).filter(Boolean);
      current.institution = parts[0] ?? cleanText;
      if (dateMatch) {
        current.startDate = dateMatch[1].trim();
        current.endDate = /^(?:present|current|now)$/i.test(dateMatch[2])
          ? ''
          : dateMatch[2].trim();
      } else if (yearMatch && !current.endDate) {
        current.endDate = yearMatch[1];
      }
    } else {
      current.details = current.details ? `${current.details}; ${cleanText}` : cleanText;
    }
  }

  pushCurrent();
  return items;
}

function parseSkillsLines(lines: string[]) {
  const allItems: string[] = [];
  const seen = new Set<string>();

  for (const rawLine of lines) {
    const cleaned = stripBullet(rawLine).replace(/^[A-Za-z &/]+:\s*/, '');
    const parts = cleaned
      .split(/[,|•·;]+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 2 && s.length <= 45);
    for (const p of parts) {
      const low = p.toLowerCase();
      if (!seen.has(low)) {
        seen.add(low);
        allItems.push(p);
      }
    }
  }

  if (allItems.length === 0) return [];
  return [
    {
      id: makeId('sk', 0),
      category: 'Skills',
      items: allItems.slice(0, 30),
    },
  ];
}

function parseCertificationsLines(lines: string[]): CertificationItem[] {
  return lines
    .map(stripBullet)
    .filter((l) => l.length >= 3)
    .map((line, idx) => {
      const yearMatch = line.match(SINGLE_YEAR_REGEX);
      const parts = line.split(/\s*[|–—-]\s*/).filter(Boolean);
      return {
        id: makeId('cert', idx),
        name: parts[0] ?? line,
        issuer: parts[1] ?? '',
        issueDate: yearMatch ? yearMatch[1] : '',
        expiryDate: '',
        credentialId: '',
      };
    });
}

function parseLanguagesLines(lines: string[]): LanguageItem[] {
  const items: LanguageItem[] = [];
  for (const raw of lines) {
    const parts = stripBullet(raw)
      .split(/[,|•·;]+/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const part of parts) {
      const match = part.match(/^([A-Za-z\s]+?)(?:\s*\(([^)]+)\))?$/);
      if (!match) continue;
      const lang = match[1].trim();
      const levelRaw = (match[2] ?? '').toLowerCase();
      let proficiency: LanguageItem['proficiency'] = 'Professional Working';
      if (levelRaw.includes('native') || levelRaw.includes('bilingual')) {
        proficiency = 'Native / Bilingual';
      } else if (levelRaw.includes('fluent')) {
        proficiency = 'Fluent';
      } else if (levelRaw.includes('inter')) {
        proficiency = 'Intermediate';
      } else if (levelRaw.includes('basic') || levelRaw.includes('elem')) {
        proficiency = 'Elementary';
      }
      if (lang.length >= 2 && lang.length <= 30) {
        items.push({ id: makeId('lang', items.length), language: lang, proficiency });
      }
    }
  }
  return items;
}

function parseProjectsLines(lines: string[]): ProjectItem[] {
  const items: ProjectItem[] = [];
  for (const raw of lines) {
    const clean = stripBullet(raw);
    if (!clean) continue;
    const parts = clean.split(/\s*[|–—:]\s*/);
    if (parts.length >= 2) {
      items.push({
        id: makeId('proj', items.length),
        title: parts[0].trim(),
        roleOrContext: '',
        dateRange: '',
        link: '',
        description: parts.slice(1).join(' — ').trim(),
        highlights: [],
      });
    } else if (items.length > 0 && isBulletLine(raw)) {
      items[items.length - 1].highlights.push(clean);
    } else {
      items.push({
        id: makeId('proj', items.length),
        title: clean,
        roleOrContext: '',
        dateRange: '',
        link: '',
        description: '',
        highlights: [],
      });
    }
  }
  return items;
}

function parseAwardsLines(lines: string[]): AwardItem[] {
  return lines
    .map(stripBullet)
    .filter((l) => l.length >= 3)
    .map((line, idx) => {
      const yearMatch = line.match(SINGLE_YEAR_REGEX);
      const parts = line.split(/\s*[|–—-]\s*/).filter(Boolean);
      return {
        id: makeId('aw', idx),
        title: parts[0] ?? line,
        issuer: parts[1] ?? '',
        date: yearMatch ? yearMatch[1] : '',
        description: '',
      };
    });
}

/**
 * Pure, deterministic parser converting raw resume text into structured ResumeData.
 */
export function resumeTextToData(rawText: string): Partial<ResumeData> {
  const normalized = rawText.replace(/\r\n?/g, '\n').trim();
  if (!normalized) return {};

  const lines = normalized.split('\n').map((l) => l.trim());

  const headerLines: string[] = [];
  const sectionBuckets: Record<DetectedSection, string[]> = {
    summary: [],
    experience: [],
    education: [],
    skills: [],
    certifications: [],
    languages: [],
    projects: [],
    awards: [],
  };

  let activeSection: DetectedSection | null = null;
  for (const line of lines) {
    if (!line) continue;
    const heading = matchHeading(line);
    if (heading) {
      activeSection = heading;
      continue;
    }
    if (!activeSection) {
      headerLines.push(line);
    } else {
      sectionBuckets[activeSection].push(line);
    }
  }

  // Extract contact info from top header lines (and fallback to full text for email/phone/links)
  const topBlock = headerLines.slice(0, 8).join('\n');
  const email = (topBlock.match(EMAIL_REGEX) ?? normalized.match(EMAIL_REGEX))?.[0] ?? '';
  const phone = (topBlock.match(PHONE_REGEX) ?? normalized.match(PHONE_REGEX))?.[0] ?? '';
  const linkedin = (normalized.match(LINKEDIN_REGEX))?.[0] ?? '';
  const github = (normalized.match(GITHUB_REGEX))?.[0] ?? '';

  let website = '';
  for (const match of topBlock.matchAll(new RegExp(URL_REGEX.source, 'gi'))) {
    const candidate = match[0];
    if (
      !candidate.includes('@') &&
      !/linkedin\.com/i.test(candidate) &&
      !/github\.com/i.test(candidate)
    ) {
      website = candidate;
      break;
    }
  }

  // First non-contact line is typically the full name; second short line is headline or location
  const nameCandidates = headerLines.filter(
    (l) => !EMAIL_REGEX.test(l) && !PHONE_REGEX.test(l) && !LINKEDIN_REGEX.test(l) && l.length <= 60
  );
  const fullName = nameCandidates[0]?.split(/[|•]/)[0]?.trim() ?? '';
  const secondLine = nameCandidates[1] ?? '';
  const locationMatch = topBlock.match(/\b([A-Z][a-z]{1,20}(?:\s+[A-Z][a-z]{1,20})*,\s*[A-Z]{2})\b/);
  const location = locationMatch?.[1]?.trim() ?? '';
  const headline =
    secondLine && secondLine !== location && !URL_REGEX.test(secondLine) ? secondLine : '';

  const summary = sectionBuckets.summary.join(' ').replace(/\s{2,}/g, ' ').trim();
  const experience = parseExperienceLines(sectionBuckets.experience);
  const education = parseEducationLines(sectionBuckets.education);
  const skills = parseSkillsLines(sectionBuckets.skills);
  const certifications = parseCertificationsLines(sectionBuckets.certifications);
  const languages = parseLanguagesLines(sectionBuckets.languages);
  const projects = parseProjectsLines(sectionBuckets.projects);
  const awards = parseAwardsLines(sectionBuckets.awards);

  return {
    personalInfo: {
      fullName,
      headline,
      email,
      phone,
      location,
      website,
      linkedin,
      github,
    },
    ...(summary ? { summary } : {}),
    ...(experience.length > 0 ? { experience } : {}),
    ...(education.length > 0 ? { education } : {}),
    ...(skills.length > 0 ? { skills } : {}),
    ...(certifications.length > 0 ? { certifications } : {}),
    ...(languages.length > 0 ? { languages } : {}),
    ...(projects.length > 0 ? { projects } : {}),
    ...(awards.length > 0 ? { awards } : {}),
  };
}
