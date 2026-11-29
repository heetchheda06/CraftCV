import JSZip from 'jszip';
import type {
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LanguageItem,
  ProjectItem,
  ResumeData,
} from '../../types/resume';

/**
 * Parses RFC-4180 style CSV text into an array of header-keyed records.
 */
export function parseCsvRecords(csvText: string): Array<Record<string, string>> {
  const text = csvText.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\n') {
      row.push(cell.trim());
      if (row.some((v) => v.length > 0)) rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((v) => v.length > 0)) rows.push(row);
  }

  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.trim());
  return rows.slice(1).map((cols) => {
    const record: Record<string, string> = {};
    headers.forEach((h, idx) => {
      record[h] = cols[idx] ?? '';
    });
    return record;
  });
}

function getField(row: Record<string, string>, ...keys: string[]): string {
  for (const key of keys) {
    if (row[key]) return row[key];
    const found = Object.keys(row).find((k) => k.toLowerCase() === key.toLowerCase());
    if (found && row[found]) return row[found];
  }
  return '';
}

function makeId(prefix: string, idx: number): string {
  return `${prefix}-li-${idx}-${Math.random().toString(36).slice(2, 6)}`;
}

/**
 * Pure converter from extracted LinkedIn CSV files map -> Partial<ResumeData>.
 */
export function parseLinkedInCsvMap(files: Record<string, string>): Partial<ResumeData> {
  const byName = new Map<string, string>();
  for (const [path, content] of Object.entries(files)) {
    const base = path.split('/').pop()?.toLowerCase() ?? path.toLowerCase();
    byName.set(base, content);
  }

  const profileRows = byName.has('profile.csv')
    ? parseCsvRecords(byName.get('profile.csv')!)
    : [];
  const p = profileRows[0] ?? {};
  const firstName = getField(p, 'First Name');
  const lastName = getField(p, 'Last Name');
  const fullName = [firstName, lastName].filter(Boolean).join(' ').trim();
  const headline = getField(p, 'Headline');
  const summary = getField(p, 'Summary');
  const location = getField(p, 'Geo Location', 'Location');
  const websites = getField(p, 'Websites');
  const email = getField(p, 'Email Address', 'Email');

  const positionRows = byName.has('positions.csv')
    ? parseCsvRecords(byName.get('positions.csv')!)
    : [];
  const experience: ExperienceItem[] = positionRows
    .map((row, idx) => {
      const desc = getField(row, 'Description');
      const bullets = desc
        ? desc
            .split(/\n+/)
            .map((b) => b.replace(/^[•\-*]\s*/, '').trim())
            .filter(Boolean)
        : [];
      const endDate = getField(row, 'Finished On', 'End Date');
      return {
        id: makeId('exp', idx),
        role: getField(row, 'Title', 'Position'),
        organization: getField(row, 'Company Name', 'Company'),
        location: getField(row, 'Location'),
        startDate: getField(row, 'Started On', 'Start Date'),
        endDate,
        isCurrent: !endDate,
        bullets,
      };
    })
    .filter((e) => e.role || e.organization);

  const eduRows = byName.has('education.csv')
    ? parseCsvRecords(byName.get('education.csv')!)
    : [];
  const education: EducationItem[] = eduRows
    .map((row, idx) => {
      const endDate = getField(row, 'End Date');
      return {
        id: makeId('edu', idx),
        degree: getField(row, 'Degree Name', 'Degree'),
        institution: getField(row, 'School Name', 'School'),
        location: '',
        startDate: getField(row, 'Start Date'),
        endDate,
        isCurrent: false,
        gpaOrHonors: getField(row, 'Activities'),
        details: getField(row, 'Notes'),
      };
    })
    .filter((e) => e.degree || e.institution);

  const skillRows = byName.has('skills.csv')
    ? parseCsvRecords(byName.get('skills.csv')!)
    : [];
  const skillItems = skillRows
    .map((row) => getField(row, 'Name', 'Skill'))
    .filter(Boolean);

  const certRows = byName.has('certifications.csv')
    ? parseCsvRecords(byName.get('certifications.csv')!)
    : [];
  const certifications: CertificationItem[] = certRows
    .map((row, idx) => ({
      id: makeId('cert', idx),
      name: getField(row, 'Name'),
      issuer: getField(row, 'Authority'),
      issueDate: getField(row, 'Started On'),
      expiryDate: getField(row, 'Finished On'),
      credentialId: getField(row, 'License Number'),
    }))
    .filter((c) => c.name);

  const langRows = byName.has('languages.csv')
    ? parseCsvRecords(byName.get('languages.csv')!)
    : [];
  const languages: LanguageItem[] = langRows
    .map((row, idx) => {
      const rawProf = getField(row, 'Proficiency').toLowerCase();
      let proficiency: LanguageItem['proficiency'] = 'Professional Working';
      if (rawProf.includes('native') || rawProf.includes('bilingual')) {
        proficiency = 'Native / Bilingual';
      } else if (rawProf.includes('full')) {
        proficiency = 'Fluent';
      } else if (rawProf.includes('limited')) {
        proficiency = 'Intermediate';
      } else if (rawProf.includes('elementary')) {
        proficiency = 'Elementary';
      }
      return {
        id: makeId('lang', idx),
        language: getField(row, 'Name'),
        proficiency,
      };
    })
    .filter((l) => l.language);

  const projRows = byName.has('projects.csv')
    ? parseCsvRecords(byName.get('projects.csv')!)
    : [];
  const projects: ProjectItem[] = projRows
    .map((row, idx) => ({
      id: makeId('proj', idx),
      title: getField(row, 'Title'),
      roleOrContext: '',
      dateRange: [getField(row, 'Started On'), getField(row, 'Finished On')]
        .filter(Boolean)
        .join(' – '),
      link: getField(row, 'Url'),
      description: getField(row, 'Description'),
      highlights: [],
    }))
    .filter((pr) => pr.title);

  return {
    personalInfo: {
      fullName,
      headline,
      email,
      phone: '',
      location,
      website: websites.split(/[,\s]+/)[0] ?? '',
      linkedin: '',
    },
    ...(summary ? { summary } : {}),
    ...(experience.length > 0 ? { experience } : {}),
    ...(education.length > 0 ? { education } : {}),
    ...(skillItems.length > 0
      ? {
          skills: [
            {
              id: makeId('sk', 0),
              category: 'Skills',
              items: skillItems.slice(0, 30),
            },
          ],
        }
      : {}),
    ...(certifications.length > 0 ? { certifications } : {}),
    ...(languages.length > 0 ? { languages } : {}),
    ...(projects.length > 0 ? { projects } : {}),
  };
}

export async function readLinkedInZip(file: File): Promise<Partial<ResumeData>> {
  const buffer = await file.arrayBuffer();
  const zip = await JSZip.loadAsync(buffer);

  const wanted = new Set([
    'profile.csv',
    'positions.csv',
    'education.csv',
    'skills.csv',
    'certifications.csv',
    'languages.csv',
    'projects.csv',
  ]);

  const extracted: Record<string, string> = {};
  for (const [path, entry] of Object.entries(zip.files)) {
    if (entry.dir) continue;
    const base = path.split('/').pop()?.toLowerCase() ?? '';
    if (wanted.has(base)) {
      extracted[base] = await entry.async('string');
    }
  }

  return parseLinkedInCsvMap(extracted);
}
