import { useEffect, useRef } from 'react';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../store/useResumeStore';

/**
 * Verifies any persisted JWT session on boot, loads cloud resumes,
 * and debounces autosaves of the active resume to MongoDB Atlas.
 */
export function useCloudSync() {
  const token = useAuthStore((s) => s.token);
  const setCloudStatus = useAuthStore((s) => s.setCloudStatus);
  const verifySession = useAuthStore((s) => s.verifySession);

  const activeResume = useActiveResume();
  const replaceAllResumes = useResumeStore((s) => s.replaceAllResumes);

  const skipNextSaveRef = useRef(true);
  const prevSerializedRef = useRef<string>('');

  // Verify token and hydrate resumes from MongoDB Atlas on login / reload
  useEffect(() => {
    if (!token) return;
    let cancelled = false;

    const hydrate = async () => {
      await verifySession();
      const latestToken = useAuthStore.getState().token;
      if (!latestToken || cancelled) return;

      try {
        setCloudStatus('syncing');
        const { resumes } = await api.listResumes(latestToken);
        if (!cancelled && resumes.length > 0) {
          skipNextSaveRef.current = true;
          replaceAllResumes(resumes);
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
  }, [token, verifySession, replaceAllResumes, setCloudStatus]);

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

    const timer = window.setTimeout(async () => {
      try {
        setCloudStatus('syncing');
        await api.upsertResume(token, activeResume);
        prevSerializedRef.current = serialized;
        setCloudStatus('synced');
      } catch (err) {
        setCloudStatus('error', (err as Error).message);
      }
    }, 1200);

    return () => window.clearTimeout(timer);
  }, [token, activeResume, setCloudStatus]);
}
