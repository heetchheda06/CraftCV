import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  setDoc,
} from 'firebase/firestore';
import { firebaseDb } from '../../lib/firebase';
import type { ResumeDocument, ResumeVersionSnapshot } from '../../types/resume';
import { isTrashExpired, MAX_VERSION_SNAPSHOTS } from './syncEngine';

function resumesCollection(uid: string) {
  return collection(firebaseDb, 'users', uid, 'resumes');
}

function resumeDocRef(uid: string, resumeId: string) {
  return doc(firebaseDb, 'users', uid, 'resumes', resumeId);
}

function versionsCollection(uid: string, resumeId: string) {
  return collection(firebaseDb, 'users', uid, 'resumes', resumeId, 'versions');
}

function versionDocRef(uid: string, resumeId: string, versionId: string) {
  return doc(firebaseDb, 'users', uid, 'resumes', resumeId, 'versions', versionId);
}

export async function fetchAccountResumes(uid: string): Promise<ResumeDocument[]> {
  const snap = await getDocs(resumesCollection(uid));
  const results: ResumeDocument[] = [];

  for (const d of snap.docs) {
    const raw = d.data() as ResumeDocument;
    if (raw.deletedAt && isTrashExpired(raw.deletedAt)) {
      // Clean up expired trash items (>30 days)
      await permanentlyDeleteAccountResume(uid, raw.id).catch(() => {});
      continue;
    }
    results.push({
      ...raw,
      id: raw.id || d.id,
      userId: uid,
      version: raw.version ?? 1,
      deletedAt: raw.deletedAt ?? null,
    });
  }

  return results.sort(
    (a, b) => (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0)
  );
}

export async function saveAccountResume(
  uid: string,
  resume: ResumeDocument,
  extraSnapshot?: ResumeVersionSnapshot | null
): Promise<void> {
  const version = resume.version ?? 1;
  const payload: ResumeDocument = {
    ...resume,
    userId: uid,
    version,
    deletedAt: resume.deletedAt ?? null,
  };

  await setDoc(resumeDocRef(uid, resume.id), payload, { merge: true });

  // Save automatic version snapshot
  const snapshotId = `v-${version}`;
  const snapshot: ResumeVersionSnapshot = {
    id: snapshotId,
    resumeId: resume.id,
    version,
    name: resume.name,
    domain: resume.domain,
    mode: resume.mode,
    data: resume.data,
    customization: resume.customization,
    savedAt: resume.updatedAt || new Date().toISOString(),
  };
  await setDoc(versionDocRef(uid, resume.id, snapshotId), snapshot);

  if (extraSnapshot) {
    await setDoc(versionDocRef(uid, resume.id, extraSnapshot.id), extraSnapshot);
  }
}

export async function fetchAccountResumeVersions(
  uid: string,
  resumeId: string
): Promise<ResumeVersionSnapshot[]> {
  const q = query(
    versionsCollection(uid, resumeId),
    orderBy('version', 'desc'),
    limit(MAX_VERSION_SNAPSHOTS)
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => d.data() as ResumeVersionSnapshot);
}

export async function permanentlyDeleteAccountResume(
  uid: string,
  resumeId: string
): Promise<void> {
  const versionsSnap = await getDocs(versionsCollection(uid, resumeId));
  await Promise.all(versionsSnap.docs.map((v) => deleteDoc(v.ref)));
  await deleteDoc(resumeDocRef(uid, resumeId));
}

export async function deleteAllAccountData(uid: string): Promise<void> {
  const resumesSnap = await getDocs(resumesCollection(uid));
  for (const r of resumesSnap.docs) {
    await permanentlyDeleteAccountResume(uid, r.id);
  }
}
