import { createDefaultCustomization, createEmptyResumeData } from '../../data/sampleResumes';
import type { ResumeDocument } from '../../types/resume';

const ONE_DAY_MS = 24 * 60 * 60 * 1000;
const UNTITLED_NAME_RE = /^(untitled|my professional resume|general resume|resume\s*\d*)$/i;

/**
 * Ensures any resume loaded from Firestore or localStorage has all required
 * nested fields so older saved documents never crash the editor or preview.
 */
export function sanitizeResumeDocument(
  raw: Partial<ResumeDocument> & { id: string }
): ResumeDocument {
  const domain = raw.domain || 'general';
  const emptyData = createEmptyResumeData();
  const defaultCust = createDefaultCustomization(domain);
  const rawData = raw.data || emptyData;
  const rawCust = raw.customization || defaultCust;

  return {
    ...raw,
    id: raw.id,
    name: raw.name || 'My Resume',
    domain,
    mode: raw.mode || 'resume',
    version: raw.version ?? 1,
    deletedAt: raw.deletedAt ?? null,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
    data: {
      ...emptyData,
      ...rawData,
      personalInfo: {
        ...emptyData.personalInfo,
        ...(rawData.personalInfo || {}),
      },
      summary: rawData.summary ?? '',
      experience: Array.isArray(rawData.experience) ? rawData.experience : [],
      education: Array.isArray(rawData.education) ? rawData.education : [],
      skills: Array.isArray(rawData.skills) ? rawData.skills : [],
      projects: Array.isArray(rawData.projects) ? rawData.projects : [],
      certifications: Array.isArray(rawData.certifications) ? rawData.certifications : [],
      languages: Array.isArray(rawData.languages) ? rawData.languages : [],
      awards: Array.isArray(rawData.awards) ? rawData.awards : [],
      publications: Array.isArray(rawData.publications) ? rawData.publications : [],
      volunteering: Array.isArray(rawData.volunteering) ? rawData.volunteering : [],
      references: Array.isArray(rawData.references) ? rawData.references : [],
      customSections: Array.isArray(rawData.customSections) ? rawData.customSections : [],
    },
    customization: {
      ...defaultCust,
      ...rawCust,
      sectionOrder: Array.isArray(rawCust.sectionOrder)
        ? rawCust.sectionOrder
        : defaultCust.sectionOrder,
      hiddenSections: Array.isArray(rawCust.hiddenSections)
        ? rawCust.hiddenSections
        : defaultCust.hiddenSections,
      pageSize: rawCust.pageSize === 'a4' || rawCust.pageSize === 'letter'
        ? rawCust.pageSize
        : defaultCust.pageSize,
    },
  };
}

/**
 * Returns true when a resume has no meaningful user-entered content.
 */
export function isResumeEmpty(doc: ResumeDocument): boolean {
  const { data } = doc;
  if (!data) return true;

  const p = data.personalInfo;
  const hasPersonal = Boolean(
    p?.fullName?.trim() ||
      p?.email?.trim() ||
      p?.phone?.trim() ||
      p?.location?.trim() ||
      p?.headline?.trim() ||
      p?.website?.trim() ||
      p?.linkedin?.trim() ||
      p?.github?.trim()
  );
  if (hasPersonal) return false;

  if (data.summary?.trim()) return false;

  const hasSkills = (data.skills ?? []).some(
    (cat) => (cat.items ?? []).some((item) => item.trim().length > 0)
  );
  if (hasSkills) return false;

  const hasLists =
    (data.experience ?? []).length > 0 ||
    (data.education ?? []).length > 0 ||
    (data.projects ?? []).length > 0 ||
    (data.certifications ?? []).length > 0 ||
    (data.languages ?? []).length > 0 ||
    (data.awards ?? []).length > 0 ||
    (data.publications ?? []).length > 0 ||
    (data.volunteering ?? []).length > 0 ||
    (data.references ?? []).length > 0 ||
    (data.customSections ?? []).length > 0;

  return !hasLists;
}

/**
 * Returns true if the document is both empty and has a generic/untitled name.
 */
export function isUntitledEmptyResume(doc: ResumeDocument): boolean {
  if (!isResumeEmpty(doc)) return false;
  const name = (doc.name || '').trim();
  return !name || UNTITLED_NAME_RE.test(name);
}

/**
 * One-time cleanup rule: hide empty untitled resumes older than 1 day.
 */
export function shouldHideOldEmptyUntitled(
  doc: ResumeDocument,
  nowMs: number = Date.now()
): boolean {
  if (doc.deletedAt) return false;
  if (!isUntitledEmptyResume(doc)) return false;
  const ts = Date.parse(doc.updatedAt || doc.createdAt || '');
  if (!Number.isFinite(ts) || ts <= 0) return true;
  return nowMs - ts > ONE_DAY_MS;
}

/**
 * Filters local guest resumes before merging into a signed-in account:
 * - Skips completely empty resumes so sign-in never creates blank "Untitled" docs.
 * - Keeps at most ONE guest resume if multiple un-owned local drafts exist,
 *   preventing duplicate uploads across repeated sign-ins.
 */
export function filterGuestResumesForAccountMerge(
  localResumes: ResumeDocument[],
  remoteIds: Set<string> = new Set()
): ResumeDocument[] {
  const result: ResumeDocument[] = [];
  let addedNewGuestDraft = false;

  const sorted = sortResumesByUpdatedDesc(localResumes);
  for (const doc of sorted) {
    if (doc.deletedAt && !remoteIds.has(doc.id)) continue;

    // Already exists in the account: keep for conflict resolution
    if (remoteIds.has(doc.id)) {
      result.push(doc);
      continue;
    }

    // Skip empty local resumes so they never pollute the account
    if (isResumeEmpty(doc)) continue;

    // Only carry over one unsaved guest resume into the account
    if (!doc.userId) {
      if (addedNewGuestDraft) continue;
      addedNewGuestDraft = true;
    }

    result.push(doc);
  }

  return result;
}

/**
 * Sorts resumes by `updatedAt` descending (newest first).
 */
export function sortResumesByUpdatedDesc(resumes: ResumeDocument[]): ResumeDocument[] {
  return [...resumes].sort(
    (a, b) => (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0)
  );
}

/**
 * Picks which resume to open on startup or after sign-in:
 * 1. First matching non-deleted resume from `preferredIds` (e.g. URL id -> account lastOpened -> device lastOpened)
 * 2. Otherwise the non-deleted resume with the newest `updatedAt` timestamp
 * 3. `null` if the user has no active resumes
 */
export function pickInitialActiveResume(
  resumes: ResumeDocument[],
  preferredIds: Array<string | null | undefined> = []
): ResumeDocument | null {
  const active = resumes.filter((r) => !r.deletedAt);
  if (active.length === 0) return null;

  for (const preferredId of preferredIds) {
    if (!preferredId) continue;
    const match = active.find((r) => r.id === preferredId);
    if (match) return match;
  }

  const sorted = sortResumesByUpdatedDesc(active);
  return sorted[0] ?? null;
}
