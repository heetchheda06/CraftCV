import { useEffect, useState } from 'react';
import { History, Loader2, RotateCcw } from 'lucide-react';
import { COPY } from '../../content/copy';
import { fetchAccountResumeVersions } from '../../features/cloud/firestoreResumes';
import { useAuthStore } from '../../store/useAuthStore';
import { useResumeStore } from '../../store/useResumeStore';
import type { ResumeVersionSnapshot } from '../../types/resume';
import { Button, Modal } from '../ui';

interface VersionHistoryModalProps {
  open: boolean;
  resumeId: string | null;
  onClose: () => void;
}

const EMPTY_HISTORY: ResumeVersionSnapshot[] = [];

export function VersionHistoryModal({
  open,
  resumeId,
  onClose,
}: VersionHistoryModalProps) {
  const user = useAuthStore((s) => s.user);
  const versionHistory = useResumeStore((s) => s.versionHistory);
  const localHistory = resumeId ? versionHistory[resumeId] ?? EMPTY_HISTORY : EMPTY_HISTORY;
  const restoreResumeVersion = useResumeStore((s) => s.restoreResumeVersion);

  const [remoteHistory, setRemoteHistory] = useState<ResumeVersionSnapshot[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open || !resumeId || !user?.id) {
      setRemoteHistory([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    fetchAccountResumeVersions(user.id, resumeId)
      .then((list) => {
        if (!cancelled) setRemoteHistory(list);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, resumeId, user?.id]);

  // Merge remote + local snapshots by version number
  const mergedMap = new Map<number, ResumeVersionSnapshot>();
  for (const snap of [...remoteHistory, ...localHistory]) {
    if (!mergedMap.has(snap.version)) {
      mergedMap.set(snap.version, snap);
    }
  }
  const snapshots = Array.from(mergedMap.values())
    .sort((a, b) => b.version - a.version)
    .slice(0, 30);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={COPY.cloud.history.title}
      subtitle={COPY.cloud.history.subtitle}
      maxWidthClass="max-w-lg"
    >
      <div className="space-y-3">
        {loading && (
          <div className="flex items-center gap-2 text-[12px] text-ink-muted">
            <Loader2 size={14} className="animate-spin text-accent" />
            <span>{COPY.common.loading}</span>
          </div>
        )}

        {!loading && snapshots.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-card border border-dashed border-hairline p-8 text-center">
            <History size={20} className="text-ink-muted" />
            <p className="mt-2 text-[13px] text-ink-secondary">
              {COPY.cloud.history.empty}
            </p>
          </div>
        ) : (
          <div className="max-h-[55vh] divide-y divide-hairline overflow-y-auto rounded-card border border-hairline custom-scrollbar">
            {snapshots.map((snap) => {
              const savedDate = new Date(snap.savedAt);
              const formatted = Number.isNaN(savedDate.getTime())
                ? snap.savedAt
                : savedDate.toLocaleString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

              return (
                <div
                  key={snap.id}
                  className="flex items-center justify-between gap-3 bg-canvas-surface px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-ink-primary truncate">
                      {COPY.cloud.history.versionLabel(snap.version)} · {snap.name}
                    </p>
                    <p className="text-[12px] text-ink-muted">{formatted}</p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      if (resumeId) {
                        restoreResumeVersion(resumeId, snap);
                        onClose();
                      }
                    }}
                  >
                    <RotateCcw size={13} strokeWidth={1.5} />
                    {COPY.cloud.history.restore}
                  </Button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
