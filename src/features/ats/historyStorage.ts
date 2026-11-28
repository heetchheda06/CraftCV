import type { AtsScoreSnapshot } from './types';

const ATS_HISTORY_STORAGE_KEY = 'craftcv:ats-history';
const MAX_SNAPSHOTS_PER_RESUME = 20;

type HistoryMap = Record<string, AtsScoreSnapshot[]>;

function readHistoryMap(): HistoryMap {
  try {
    const raw = window.localStorage.getItem(ATS_HISTORY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as HistoryMap;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeHistoryMap(map: HistoryMap): void {
  try {
    window.localStorage.setItem(ATS_HISTORY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function getAtsScoreHistory(resumeId: string): AtsScoreSnapshot[] {
  const map = readHistoryMap();
  return Array.isArray(map[resumeId]) ? map[resumeId] : [];
}

export function recordAtsScoreSnapshot(
  resumeId: string,
  score: number,
  hasJobDescription: boolean
): AtsScoreSnapshot[] {
  const map = readHistoryMap();
  const current = Array.isArray(map[resumeId]) ? map[resumeId] : [];
  const last = current[current.length - 1];

  // Skip recording duplicate consecutive identical scores
  if (last && last.score === score && last.hasJobDescription === hasJobDescription) {
    return current;
  }

  const next = [
    ...current,
    {
      timestamp: new Date().toISOString(),
      score,
      hasJobDescription,
    },
  ].slice(-MAX_SNAPSHOTS_PER_RESUME);

  map[resumeId] = next;
  writeHistoryMap(map);
  return next;
}
