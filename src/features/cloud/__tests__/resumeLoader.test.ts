import { describe, expect, it, beforeEach } from 'vitest';
import { createDefaultCustomization, createEmptyResumeData } from '../../../data/sampleResumes';
import { useResumeStore } from '../../../store/useResumeStore';
import type { ResumeDocument } from '../../../types/resume';
import {
  filterGuestResumesForAccountMerge,
  isResumeEmpty,
  isUntitledEmptyResume,
  pickInitialActiveResume,
  shouldHideOldEmptyUntitled,
} from '../resumeLoader';

function makeDoc(
  id: string,
  overrides: Partial<ResumeDocument> = {}
): ResumeDocument {
  const data = createEmptyResumeData();
  data.personalInfo.fullName = `User ${id}`;
  return {
    id,
    name: `Resume ${id}`,
    domain: 'general',
    mode: 'resume',
    data,
    customization: createDefaultCustomization('general'),
    version: 1,
    deletedAt: null,
    createdAt: '2026-01-01T10:00:00.000Z',
    updatedAt: '2026-01-01T10:00:00.000Z',
    ...overrides,
  };
}

describe('resumeLoader & sign-in resume restoration', () => {
  beforeEach(() => {
    useResumeStore.getState().resetForLogout();
  });

  it('opens the newest updated resume when a user has 3 resumes', () => {
    const r1 = makeDoc('r1', { updatedAt: '2026-02-01T10:00:00.000Z' });
    const r2 = makeDoc('r2', { updatedAt: '2026-02-05T14:30:00.000Z' });
    const r3 = makeDoc('r3', { updatedAt: '2026-02-03T08:00:00.000Z' });

    const chosen = pickInitialActiveResume([r1, r2, r3]);
    expect(chosen?.id).toBe('r2');

    useResumeStore.getState().replaceAllResumes([r1, r2, r3]);
    expect(useResumeStore.getState().activeResumeId).toBe('r2');
  });

  it('returns null when user has no resumes so the Choose your field start screen is shown', () => {
    expect(pickInitialActiveResume([])).toBeNull();
    useResumeStore.getState().replaceAllResumes([]);
    expect(useResumeStore.getState().resumes).toHaveLength(0);
    expect(useResumeStore.getState().activeResumeId).toBe('');
  });

  it('remembers and reopens the lastOpenedResumeId across refresh', () => {
    const older = makeDoc('older', { updatedAt: '2026-02-01T10:00:00.000Z' });
    const newer = makeDoc('newer', { updatedAt: '2026-02-10T10:00:00.000Z' });

    useResumeStore.getState().replaceAllResumes([older, newer]);
    useResumeStore.getState().selectResume('older');
    expect(useResumeStore.getState().lastOpenedResumeId).toBe('older');

    // Simulate reload / re-hydration with the persisted lastOpenedResumeId
    useResumeStore.getState().replaceAllResumes([older, newer]);
    expect(useResumeStore.getState().activeResumeId).toBe('older');
  });

  it('falls back to the newest non-deleted resume if lastOpenedResumeId is deleted', () => {
    const deletedLast = makeDoc('deleted-last', {
      updatedAt: '2026-02-12T10:00:00.000Z',
      deletedAt: '2026-02-13T10:00:00.000Z',
    });
    const r1 = makeDoc('r1', { updatedAt: '2026-02-01T10:00:00.000Z' });
    const r2 = makeDoc('r2', { updatedAt: '2026-02-08T10:00:00.000Z' });

    const chosen = pickInitialActiveResume([deletedLast, r1, r2], ['deleted-last']);
    expect(chosen?.id).toBe('r2');
  });

  it('does not create extra resumes or upload empty local drafts on sign-in', () => {
    // Store starts empty (never auto-creates a blank resume)
    expect(useResumeStore.getState().resumes).toHaveLength(0);

    const emptyLocal = makeDoc('local-empty', {
      name: 'My Professional Resume',
      data: createEmptyResumeData(),
    });
    expect(isResumeEmpty(emptyLocal)).toBe(true);

    const editedGuest = makeDoc('guest-1', {
      name: 'Nurse Resume',
      updatedAt: '2026-02-10T12:00:00.000Z',
    });
    const secondGuest = makeDoc('guest-2', {
      name: 'Extra Draft',
      updatedAt: '2026-02-09T12:00:00.000Z',
    });

    const filtered = filterGuestResumesForAccountMerge(
      [emptyLocal, secondGuest, editedGuest],
      new Set()
    );
    expect(filtered.map((r) => r.id)).toEqual(['guest-1']);
  });

  it('hides empty untitled resumes older than 1 day during one-time cleanup', () => {
    const nowMs = Date.parse('2026-02-15T12:00:00.000Z');
    const oldUntitled = makeDoc('old-empty', {
      name: 'Untitled',
      data: createEmptyResumeData(),
      updatedAt: '2026-02-13T10:00:00.000Z',
    });
    const recentUntitled = makeDoc('recent-empty', {
      name: 'Untitled',
      data: createEmptyResumeData(),
      updatedAt: '2026-02-15T06:00:00.000Z',
    });
    const oldNamedWithContent = makeDoc('old-real', {
      name: 'Untitled',
      updatedAt: '2026-02-10T10:00:00.000Z',
    });

    expect(isUntitledEmptyResume(oldUntitled)).toBe(true);
    expect(shouldHideOldEmptyUntitled(oldUntitled, nowMs)).toBe(true);
    expect(shouldHideOldEmptyUntitled(recentUntitled, nowMs)).toBe(false);
    expect(shouldHideOldEmptyUntitled(oldNamedWithContent, nowMs)).toBe(false);
  });
});
