import { useEffect, useRef } from 'react';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../store/useResumeStore';

/**
 * Verifies any persisted JWT session on boot, merges local & cloud resumes
 * (newest updatedAt wins so local edits are never overwritten), and debounces
 * + flushes autosaves of the active resume to MongoDB Atlas.
 */
export function useCloudSync() {
  const token = useAuthStore((s) => s.token);
  const setCloudStatus = useAuthStore((s) => s.setCloudStatus);
  const verifySession = useAuthStore((s) => s.verifySession);

  const activeResume = useActiveResume();
  const mergeCloudResumes = useResumeStore((s) => s.mergeCloudResumes);

  const skipNextSaveRef = useRef(true);
  const prevSerializedRef = useRef<string>('');
  const pendingResumeRef = useRef<typeof activeResume | null>(null);

  // Verify token and safely merge local + cloud resumes on login / reload
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const hydrate = async () => {
      await verifySession();
      const latestToken = useAuthStore.getState().token;
      if (!latestToken || cancelled) return;

      try {
        setCloudStatus('syncing');
        const localResumes = useResumeStore.getState().resumes;
        const { resumes } = await api.syncResumes(latestToken, localResumes);
        if (!cancelled && resumes.length > 0) {
          skipNextSaveRef.current = true;
          mergeCloudResumes(resumes);
        }
        if (!cancelled) setCloudStatus('synced');
      } catch (err) {
        if (!cancelled) {
          setCloudStatus('error', (err as Error).message);
        }
      }
    };

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [token, verifySession, mergeCloudResumes, setCloudStatus]);

  // Debounced autosave of active resume to MongoDB Atlas when signed in
  useEffect(() => {
    if (!token || !activeResume) return;

    const serialized = JSON.stringify({
      id: activeResume.id,
      name: activeResume.name,
      domain: activeResume.domain,
      mode: activeResume.mode,
      data: activeResume.data,
      customization: activeResume.customization,
    });

    if (skipNextSaveRef.current) {
      skipNextSaveRef.current = false;
      prevSerializedRef.current = serialized;
      return;
    }

    if (serialized === prevSerializedRef.current) return;

    pendingResumeRef.current = activeResume;

    const timer = window.setTimeout(async () => {
      try {
        setCloudStatus('syncing');
        await api.upsertResume(token, activeResume);
        prevSerializedRef.current = serialized;
        pendingResumeRef.current = null;
        setCloudStatus('synced');
      } catch (err) {
        setCloudStatus('error', (err as Error).message);
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, [token, activeResume, setCloudStatus]);

  // Flush any unsaved changes immediately if the user refreshes or closes the tab
  useEffect(() => {
    if (!token) return;

    const flushPending = () => {
      const pending = pendingResumeRef.current;
      if (!pending) return;
      pendingResumeRef.current = null;
      api.upsertResumeKeepalive(token, pending);
    };

    window.addEventListener('beforeunload', flushPending);
    window.addEventListener('pagehide', flushPending);
    return () => {
      window.removeEventListener('beforeunload', flushPending);
      window.removeEventListener('pagehide', flushPending);
    };
  }, [token]);
}
