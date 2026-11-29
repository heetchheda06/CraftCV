import type { ResumeDocument, ResumeVersionSnapshot } from '../../types/resume';

export const TRASH_RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
export const MAX_VERSION_SNAPSHOTS = 30;

export interface ConflictResolutionResult {
  winner: ResumeDocument;
  archivedSnapshot: ResumeVersionSnapshot | null;
}

/**
 * Resolves a conflict when the same resume is edited on two devices.
 * Keeps the newest change and preserves the other version as a snapshot.
 */
export function resolveResumeConflict(
  local: ResumeDocument,
  remote: ResumeDocument
): ConflictResolutionResult {
  const localTime = Date.parse(local.updatedAt || '') || 0;
  const remoteTime = Date.parse(remote.updatedAt || '') || 0;
  const localVer = local.version ?? 1;
  const remoteVer = remote.version ?? 1;

  const localWins =
    localTime > remoteTime || (localTime === remoteTime && localVer >= remoteVer);

  const winner = localWins ? local : remote;
  const loser = localWins ? remote : local;

  const sameContent =
    JSON.stringify(winner.data) === JSON.stringify(loser.data) &&
    JSON.stringify(winner.customization) === JSON.stringify(loser.customization) &&
    winner.name === loser.name;

  if (sameContent) {
    return { winner, archivedSnapshot: null };
  }

  const archivedSnapshot: ResumeVersionSnapshot = {
    id: `ver-${loser.version ?? 1}-${Date.parse(loser.updatedAt || '') || Date.now()}`,
    resumeId: loser.id,
    version: loser.version ?? 1,
    name: loser.name,
    domain: loser.domain,
    mode: loser.mode,
    data: loser.data,
    customization: loser.customization,
    savedAt: loser.updatedAt || new Date().toISOString(),
  };

  return {
    winner: {
      ...winner,
      version: Math.max(localVer, remoteVer) + 1,
    },
    archivedSnapshot,
  };
}

export function isTrashExpired(deletedAt?: string | null, nowMs = Date.now()): boolean {
  if (!deletedAt) return false;
  const deletedMs = Date.parse(deletedAt);
  if (Number.isNaN(deletedMs)) return false;
  return nowMs - deletedMs >= TRASH_RETENTION_MS;
}

export function getTrashDaysLeft(deletedAt?: string | null, nowMs = Date.now()): number {
  if (!deletedAt) return 30;
  const deletedMs = Date.parse(deletedAt);
  if (Number.isNaN(deletedMs)) return 30;
  const remaining = TRASH_RETENTION_MS - (nowMs - deletedMs);
  return Math.max(0, Math.ceil(remaining / (24 * 60 * 60 * 1000)));
}

export function appendVersionSnapshot(
  existing: ResumeVersionSnapshot[],
  doc: ResumeDocument,
  max = MAX_VERSION_SNAPSHOTS
): ResumeVersionSnapshot[] {
  const versionNum = doc.version ?? 1;
  const snapshot: ResumeVersionSnapshot = {
    id: `ver-${versionNum}-${Date.now().toString(36)}`,
    resumeId: doc.id,
    version: versionNum,
    name: doc.name,
    domain: doc.domain,
    mode: doc.mode,
    data: doc.data,
    customization: doc.customization,
    savedAt: doc.updatedAt || new Date().toISOString(),
  };

  const filtered = existing.filter((s) => s.version !== versionNum);
  return [snapshot, ...filtered].slice(0, max);
}
