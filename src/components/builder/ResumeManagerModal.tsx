import { useState } from 'react';
import {
  Check,
  Copy,
  FilePlus2,
  FolderOpen,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { DOMAIN_PRESETS, getDomainPreset } from '../../data/domains';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { DomainId } from '../../types/resume';
import { calculateResumeStrength } from '../../utils/strengthCalculator';

interface ResumeManagerModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeManagerModal({ open, onClose }: ResumeManagerModalProps) {
  const resumes = useResumeStore((s) => s.resumes);
  const activeResume = useActiveResume();
  const selectResume = useResumeStore((s) => s.selectResume);
  const createResume = useResumeStore((s) => s.createResume);
  const duplicateResume = useResumeStore((s) => s.duplicateResume);
  const renameResume = useResumeStore((s) => s.renameResume);
  const deleteResume = useResumeStore((s) => s.deleteResume);
  const authToken = useAuthStore((s) => s.token);

  const [newName, setNewName] = useState('');
  const [newDomain, setNewDomain] = useState<DomainId>(activeResume.domain);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');

  if (!open) return null;

  const handleCreate = (useSampleData: boolean) => {
    const preset = getDomainPreset(newDomain);
    const title = newName.trim() || `${preset.shortName} Resume ${resumes.length + 1}`;
    const createdId = createResume({
      name: title,
      domain: newDomain,
      useSampleData,
    });
    if (authToken) {
      const created = useResumeStore.getState().resumes.find((r) => r.id === createdId);
      if (created) {
        api.upsertResume(authToken, created).catch(() => {});
      }
    }
    setNewName('');
    onClose();
  };

  const handleDuplicate = (id: string) => {
    const copyId = duplicateResume(id);
    if (authToken) {
      const copy = useResumeStore.getState().resumes.find((r) => r.id === copyId);
      if (copy) {
        api.upsertResume(authToken, copy).catch(() => {});
      }
    }
  };

  const handleRenameCommit = (id: string) => {
    renameResume(id, renameDraft);
    setRenamingId(null);
    if (authToken) {
      const updated = useResumeStore.getState().resumes.find((r) => r.id === id);
      if (updated) {
        api.upsertResume(authToken, updated).catch(() => {});
      }
    }
  };

  const handleDelete = (id: string) => {
    deleteResume(id);
    if (authToken) {
      api.deleteResume(authToken, id).catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-label="Manage your resumes and CVs"
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <FolderOpen className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                My Resumes &amp; CVs ({resumes.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Build separate tailored resumes for different roles, industries, or CVs.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close resume manager"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto p-6">
          {/* Create New Resume Bar */}
          <div className="rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/20">
            <div className="mb-3 flex items-center gap-2">
              <FilePlus2 className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Create Another Resume
              </h3>
            </div>
            <div className="grid gap-2.5 sm:grid-cols-12">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g., ICU Nurse CV, Product Manager Resume"
                className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none sm:col-span-5 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <select
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value as DomainId)}
                aria-label="Choose profession preset for new resume"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none sm:col-span-3 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {DOMAIN_PRESETS.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => handleCreate(false)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700 sm:col-span-2"
              >
                <Plus className="h-3.5 w-3.5" />
                Blank
              </button>
              <button
                type="button"
                onClick={() => handleCreate(true)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-teal-300 bg-teal-50 px-3 py-2 text-xs font-semibold text-teal-800 hover:bg-teal-100 sm:col-span-2 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Example
              </button>
            </div>
          </div>

          {/* Saved Resumes Grid */}
          <div className="grid gap-4 sm:grid-cols-2">
            {resumes.map((doc) => {
              const isActive = doc.id === activeResume.id;
              const isRenaming = renamingId === doc.id;
              const preset = getDomainPreset(doc.domain);
              const strength = calculateResumeStrength(doc.data);
              const updatedLabel = doc.updatedAt
                ? new Date(doc.updatedAt).toLocaleDateString([], {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })
                : '';

              return (
                <div
                  key={doc.id}
                  className={`flex flex-col justify-between rounded-2xl border p-4 transition ${
                    isActive
                      ? 'border-indigo-500 bg-indigo-50/40 ring-2 ring-indigo-500/20 dark:bg-indigo-950/30'
                      : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      {isRenaming ? (
                        <input
                          type="text"
                          autoFocus
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => handleRenameCommit(doc.id)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleRenameCommit(doc.id);
                          }}
                          className="flex-1 rounded-lg border border-indigo-400 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white"
                        />
                      ) : (
                        <h4 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
                          {doc.name}
                        </h4>
                      )}

                      {isActive && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-indigo-600 px-2 py-0.5 text-[10px] font-semibold text-white">
                          <Check className="h-3 w-3" />
                          Active
                        </span>
                      )}
                    </div>

                    <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">
                      {doc.data.personalInfo.fullName || 'Untitled Person'} · {preset.shortName}
                    </p>

                    <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {doc.mode === 'cv' ? 'Multi-Page CV' : '1-Page Resume'}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {doc.customization.templateId}
                      </span>
                      <span className="rounded-md bg-teal-50 px-2 py-0.5 font-semibold text-teal-700 dark:bg-teal-950/50 dark:text-teal-300">
                        {strength.score}% complete
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800">
                    <span className="text-[11px] text-slate-400">Updated {updatedLabel}</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        title="Rename"
                        onClick={() => {
                          setRenamingId(doc.id);
                          setRenameDraft(doc.name);
                        }}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Duplicate a copy"
                        onClick={() => handleDuplicate(doc.id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        title="Delete"
                        onClick={() => handleDelete(doc.id)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          selectResume(doc.id);
                          onClose();
                        }}
                        className="ml-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        {isActive ? 'Continue' : 'Open'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
