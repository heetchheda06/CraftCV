import type { ResumeDocument } from '../../types/resume';

export interface OfflineQueueItem {
  type: 'upsert' | 'delete';
  resumeId: string;
  doc?: ResumeDocument;
  queuedAt: string;
}

const QUEUE_KEY = 'craftcv:offline-queue';
let memoryFallbackQueue: OfflineQueueItem[] = [];

function hasLocalStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function getOfflineQueue(): OfflineQueueItem[] {
  if (!hasLocalStorage()) return memoryFallbackQueue;
  try {
    const raw = window.localStorage.getItem(QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflineQueueItem[]) : [];
  } catch {
    return memoryFallbackQueue;
  }
}

function writeOfflineQueue(items: OfflineQueueItem[]): void {
  memoryFallbackQueue = items;
  if (!hasLocalStorage()) return;
  try {
    window.localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function enqueueOfflineOp(item: OfflineQueueItem): OfflineQueueItem[] {
  const current = getOfflineQueue().filter((q) => q.resumeId !== item.resumeId);
  const next = [...current, item];
  writeOfflineQueue(next);
  return next;
}

export function removeOfflineOp(resumeId: string): OfflineQueueItem[] {
  const next = getOfflineQueue().filter((q) => q.resumeId !== resumeId);
  writeOfflineQueue(next);
  return next;
}

export function clearOfflineQueue(): void {
  writeOfflineQueue([]);
}

export async function flushOfflineQueue(
  handler: (item: OfflineQueueItem) => Promise<void>
): Promise<{ processed: number; remaining: number }> {
  const queue = getOfflineQueue();
  if (queue.length === 0) return { processed: 0, remaining: 0 };

  let processed = 0;
  for (const item of queue) {
    try {
      await handler(item);
      removeOfflineOp(item.resumeId);
      processed += 1;
    } catch {
      // Stop on first failure so order & backoff are preserved
      break;
    }
  }

  return { processed, remaining: getOfflineQueue().length };
}
