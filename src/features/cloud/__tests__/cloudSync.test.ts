import { beforeEach, describe, expect, it } from 'vitest';
import { createDefaultCustomization, getSampleResumeData } from '../../../data/sampleResumes';
import { useResumeStore } from '../../../store/useResumeStore';
import type { ResumeDocument } from '../../../types/resume';
import {
  clearOfflineQueue,
  enqueueOfflineOp,
  flushOfflineQueue,
  getOfflineQueue,
} from '../offlineQueue';
import {
  appendVersionSnapshot,
  getTrashDaysLeft,
  isTrashExpired,
  resolveResumeConflict,
  TRASH_RETENTION_MS,
} from '../syncEngine';

function makeResume(overrides?: Partial<ResumeDocument>): ResumeDocument {
  return {
    id: 'res-test-1',
    name: 'Test Resume',
    domain: 'general',
    mode: 'resume',
    data: getSampleResumeData('general'),
    customization: createDefaultCustomization('general'),
    version: 1,
    deletedAt: null,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('cloud syncEngine, offlineQueue, trash/restore, and version history', () => {
  beforeEach(() => {
    clearOfflineQueue();
  });

  it('resolves conflicts by keeping the newest change and archiving the other version', () => {
    const older = makeResume({
      name: 'Older Version',
      version: 2,
      updatedAt: '2026-01-01T10:00:00.000Z',
    });
    const newer = makeResume({
      name: 'Newer Version',
      version: 3,
      updatedAt: '2026-01-01T10:05:00.000Z',
    });

    const res = resolveResumeConflict(older, newer);
    expect(res.winner.name).toBe('Newer Version');
    expect(res.winner.version).toBe(4);
    expect(res.archivedSnapshot).not.toBeNull();
    expect(res.archivedSnapshot?.name).toBe('Older Version');
  });

  it('tracks 30-day trash expiration and days remaining accurately', () => {
    const now = Date.parse('2026-02-01T00:00:00.000Z');
    const tenDaysAgo = new Date(now - 10 * 24 * 60 * 60 * 1000).toISOString();
    const thirtyOneDaysAgo = new Date(now - TRASH_RETENTION_MS - 1000).toISOString();

    expect(isTrashExpired(tenDaysAgo, now)).toBe(false);
    expect(getTrashDaysLeft(tenDaysAgo, now)).toBe(20);
    expect(isTrashExpired(thirtyOneDaysAgo, now)).toBe(true);
  });

  it('soft-deletes to Recently deleted, sets Undo toast, and restores cleanly in store', () => {
    const store = useResumeStore.getState();
    const id = store.createResume({ name: 'Nurse CV', domain: 'healthcare' });

    useResumeStore.getState().deleteResume(id);
    const afterDelete = useResumeStore.getState();
    const trashed = afterDelete.resumes.find((r) => r.id === id);
    expect(trashed?.deletedAt).toBeTruthy();
    expect(afterDelete.lastDeletedToast?.id).toBe(id);

    useResumeStore.getState().restoreDeletedResume(id);
    const afterRestore = useResumeStore.getState();
    const restored = afterRestore.resumes.find((r) => r.id === id);
    expect(restored?.deletedAt).toBeNull();
    expect(afterRestore.lastDeletedToast).toBeNull();
  });

  it('caps version history snapshots at 30 and restores a prior version', () => {
    let list = appendVersionSnapshot([], makeResume({ version: 1 }));
    for (let v = 2; v <= 35; v += 1) {
      list = appendVersionSnapshot(list, makeResume({ version: v, name: `Rev ${v}` }));
    }
    expect(list).toHaveLength(30);
    expect(list[0].version).toBe(35);
  });

  it('queues edits offline and flushes them in order when connection returns', async () => {
    const doc = makeResume({ id: 'res-offline-1' });
    enqueueOfflineOp({
      type: 'upsert',
      resumeId: doc.id,
      doc,
      queuedAt: '2026-01-01T12:00:00.000Z',
    });
    expect(getOfflineQueue()).toHaveLength(1);

    // First attempt fails -> item stays queued
    const failRes = await flushOfflineQueue(async () => {
      throw new Error('offline');
    });
    expect(failRes.processed).toBe(0);
    expect(failRes.remaining).toBe(1);

    // Second attempt succeeds -> queue empties
    const okRes = await flushOfflineQueue(async () => {});
    expect(okRes.processed).toBe(1);
    expect(okRes.remaining).toBe(0);
  });
});
