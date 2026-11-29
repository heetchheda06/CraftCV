import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { COPY } from '../../content/copy';
import type { CloudSyncStatus } from '../../store/useAuthStore';

interface SavingStatusProps {
  signedIn: boolean;
  cloudSyncStatus: CloudSyncStatus;
}

export function SavingStatus({ signedIn, cloudSyncStatus }: SavingStatusProps) {
  const [faded, setFaded] = useState(false);

  useEffect(() => {
    setFaded(false);
    if (!signedIn || cloudSyncStatus !== 'synced') return;
    const t = window.setTimeout(() => setFaded(true), 2000);
    return () => window.clearTimeout(t);
  }, [signedIn, cloudSyncStatus]);

  const statusText = !signedIn
    ? COPY.cloud.status.guest
    : cloudSyncStatus === 'syncing'
      ? COPY.cloud.status.saving
      : cloudSyncStatus === 'offline'
        ? COPY.cloud.status.offline
        : cloudSyncStatus === 'error'
          ? COPY.cloud.status.error
          : 'Saved';

  const pillClass = !signedIn
    ? 'border-slate-200/80 bg-white/70 text-slate-600 dark:border-white/10 dark:bg-white/5 dark:text-slate-300'
    : cloudSyncStatus === 'syncing'
      ? 'border-indigo-200 bg-indigo-50/90 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300'
      : cloudSyncStatus === 'offline'
        ? 'border-amber-200 bg-amber-50/90 text-amber-700 dark:border-amber-400/30 dark:bg-amber-500/15 dark:text-amber-300'
        : cloudSyncStatus === 'error'
          ? 'border-rose-200 bg-rose-50/90 text-rose-700 dark:border-rose-400/30 dark:bg-rose-500/15 dark:text-rose-300'
          : 'border-emerald-200 bg-emerald-50/90 text-emerald-700 dark:border-emerald-400/30 dark:bg-emerald-500/15 dark:text-emerald-300';

  const dotClass = !signedIn
    ? 'bg-slate-400'
    : cloudSyncStatus === 'syncing'
      ? 'bg-indigo-500 animate-pulse'
      : cloudSyncStatus === 'offline'
        ? 'bg-amber-500'
        : cloudSyncStatus === 'error'
          ? 'bg-rose-500 animate-pulse'
          : 'bg-emerald-500';

  return (
    <span
      aria-live="polite"
      className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium transition-opacity duration-500 ${pillClass} ${
        faded ? 'opacity-65' : 'opacity-100'
      }`}
      title={statusText}
    >
      {signedIn && cloudSyncStatus === 'synced' ? (
        <Check size={12} strokeWidth={2.5} className="text-emerald-600 dark:text-emerald-400" />
      ) : (
        <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      )}
      <span className="truncate max-w-[140px]">{statusText}</span>
    </span>
  );
}
