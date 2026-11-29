import { useCallback, useEffect, useRef } from 'react';
import {
  isSignInWithEmailLink,
  onAuthStateChanged,
  signInWithEmailLink,
} from 'firebase/auth';
import {
  fetchAccountResumes,
  permanentlyDeleteAccountResume,
  saveAccountResume,
} from '../features/cloud/firestoreResumes';
import {
  enqueueOfflineOp,
  flushOfflineQueue,
  getOfflineQueue,
} from '../features/cloud/offlineQueue';
import { resolveResumeConflict } from '../features/cloud/syncEngine';
import { firebaseAuth } from '../lib/firebase';
import { useAuthStore } from '../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../store/useResumeStore';
import type { ResumeDocument } from '../types/resume';

const MAGIC_EMAIL_KEY = 'craftcv:magic-link-email';

export function useCloudSync() {
  const user = useAuthStore((s) => s.user);
  const setSession = useAuthStore((s) => s.setSession);
  const setCloudStatus = useAuthStore((s) => s.setCloudStatus);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);

  const activeResume = useActiveResume();
  const replaceAllResumes = useResumeStore((s) => s.replaceAllResumes);
  const addVersionSnapshot = useResumeStore((s) => s.addVersionSnapshot);

  const skipNextSaveRef = useRef(true);
  const prevSerializedRef = useRef<string>('');
  const retryAttemptRef = useRef(0);
  const retryTimerRef = useRef<number | null>(null);

  // 1. Handle Firebase Auth session persistence (30+ days) & Magic Link callback
  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      isSignInWithEmailLink(firebaseAuth, window.location.href)
    ) {
      let emailForLink = window.localStorage.getItem(MAGIC_EMAIL_KEY) || '';
      if (!emailForLink) {
        emailForLink = window.prompt('Confirm your email to finish signing in:') || '';
      }
      if (emailForLink) {
        signInWithEmailLink(firebaseAuth, emailForLink, window.location.href)
          .then(() => {
            window.localStorage.removeItem(MAGIC_EMAIL_KEY);
            window.history.replaceState({}, document.title, window.location.pathname);
          })
          .catch(() => {});
      }
    }

    const unsub = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      if (fbUser) {
        const token = await fbUser.getIdToken().catch(() => fbUser.uid);
        useAuthStore.setState({
          token,
          user: {
            id: fbUser.uid,
            name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Account',
            email: fbUser.email || '',
          },
        });
      }
    });

    return () => unsub();
  }, [setSession]);

  const processOfflineQueue = useCallback(
    async (uid: string) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setCloudStatus('offline');
        return;
      }
      const { remaining } = await flushOfflineQueue(async (item) => {
        if (item.type === 'upsert' && item.doc) {
          await saveAccountResume(uid, item.doc);
        } else if (item.type === 'delete') {
          await permanentlyDeleteAccountResume(uid, item.resumeId);
        }
      });
      if (remaining === 0) {
        retryAttemptRef.current = 0;
        setCloudStatus('synced');
      } else {
        setCloudStatus('error');
      }
    },
    [setCloudStatus]
  );

  // 2. Hydrate & merge account resumes + local guest resumes right after sign-in
  useEffect(() => {
    const uid = user?.id;
    if (!uid) return;
    let cancelled = false;

    const hydrate = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        setCloudStatus('offline');
        return;
      }

      try {
        setCloudStatus('syncing');
        await processOfflineQueue(uid);

        const remoteResumes = await fetchAccountResumes(uid);
        if (cancelled) return;

        const localResumes = useResumeStore.getState().resumes;
        const mergedMap = new Map<string, ResumeDocument>();
        const toUpload: ResumeDocument[] = [];

        for (const remote of remoteResumes) {
          mergedMap.set(remote.id, remote);
        }

        for (const local of localResumes) {
          const remote = mergedMap.get(local.id);
          if (!remote) {
            mergedMap.set(local.id, { ...local, userId: uid });
            toUpload.push({ ...local, userId: uid });
          } else {
            const { winner, archivedSnapshot } = resolveResumeConflict(local, remote);
            mergedMap.set(local.id, { ...winner, userId: uid });
            if (archivedSnapshot) {
              addVersionSnapshot(local.id, archivedSnapshot);
              toUpload.push({ ...winner, userId: uid });
            } else if (winner === local && (local.version ?? 1) > (remote.version ?? 1)) {
              toUpload.push({ ...winner, userId: uid });
            }
          }
        }

        const mergedList = Array.from(mergedMap.values()).sort(
          (a, b) => (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0)
        );

        if (!cancelled && mergedList.length > 0) {
          skipNextSaveRef.current = true;
          replaceAllResumes(mergedList);
        }

        for (const docToSave of toUpload) {
          if (cancelled) break;
          await saveAccountResume(uid, docToSave);
        }

        if (!cancelled) setCloudStatus('synced');
      } catch {
        if (!cancelled) {
          setCloudStatus(
            typeof navigator !== 'undefined' && !navigator.onLine ? 'offline' : 'error'
          );
        }
      }
    };

    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [user?.id, replaceAllResumes, addVersionSnapshot, setCloudStatus, processOfflineQueue]);

  // 3. Debounced 1-second autosave + exponential backoff retry
  useEffect(() => {
    if (!activeResume) return;
    const uid = user?.id;

    const serialized = JSON.stringify({
      id: activeResume.id,
      name: activeResume.name,
      domain: activeResume.domain,
      mode: activeResume.mode,
      data: activeResume.data,
      customization: activeResume.customization,
      deletedAt: activeResume.deletedAt ?? null,
    });

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      prevSerializedRef.current = serialized;
      return;
    }

    if (serialized === prevSerializedRef.current) return;
    if (!uid) return;

    const attemptSave = async () => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        enqueueOfflineOp({
          type: 'upsert',
          resumeId: activeResume.id,
          doc: activeResume,
          queuedAt: new Date().toISOString(),
        });
        setCloudStatus('offline');
        return;
      }

      try {
        setCloudStatus('syncing');
        await saveAccountResume(uid, activeResume);
        prevSerializedRef.current = serialized;
        retryAttemptRef.current = 0;
        setCloudStatus('synced');
      } catch {
        enqueueOfflineOp({
          type: 'upsert',
          resumeId: activeResume.id,
          doc: activeResume,
          queuedAt: new Date().toISOString(),
        });
        setCloudStatus('error');

        const delay = Math.min(16_000, 2000 * 2 ** retryAttemptRef.current);
        retryAttemptRef.current += 1;
        if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
        retryTimerRef.current = window.setTimeout(() => {
          void processOfflineQueue(uid);
        }, delay);
      }
    };

    const timer = window.setTimeout(() => {
      void attemptSave();
    }, 1000);

    return () => {
      window.clearTimeout(timer);
    };
  }, [user?.id, activeResume, setCloudStatus, processOfflineQueue]);

  // 4. Online / offline listeners to flush queued edits automatically
  useEffect(() => {
    const uid = user?.id;
    if (!uid) return;

    const handleOnline = () => {
      if (getOfflineQueue().length > 0) {
        void processOfflineQueue(uid);
      }
    };
    const handleOffline = () => {
      setCloudStatus('offline');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      if (retryTimerRef.current) window.clearTimeout(retryTimerRef.current);
    };
  }, [user?.id, processOfflineQueue, setCloudStatus]);

  return {
    saveNow: async () => {
      const uid = useAuthStore.getState().user?.id;
      if (!uid) {
        openAuthModal({ message: 'Create a free account so your resume is never lost' });
        return;
      }
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        enqueueOfflineOp({
          type: 'upsert',
          resumeId: activeResume.id,
          doc: activeResume,
          queuedAt: new Date().toISOString(),
        });
        setCloudStatus('offline');
        return;
      }
      try {
        setCloudStatus('syncing');
        await saveAccountResume(uid, activeResume);
        setCloudStatus('synced');
      } catch {
        enqueueOfflineOp({
          type: 'upsert',
          resumeId: activeResume.id,
          doc: activeResume,
          queuedAt: new Date().toISOString(),
        });
        setCloudStatus('error');
      }
    },
  };
}
