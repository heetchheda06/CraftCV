import { useState } from 'react';
import { Check, Copy, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react';
import { DOMAIN_PRESETS, getDomainPreset } from '../../data/domains';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { DomainId } from '../../types/resume';
import { calculateResumeStrength } from '../../utils/strengthCalculator';
import { Badge, Button, Input, Modal, Select } from '../ui';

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
    <Modal
      open={open}
      onClose={onClose}
      title={`My Resumes (${resumes.length})`}
      subtitle="Keep tailored versions for different roles and CVs."
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-5">
        {/* Create Row */}
        <div className="grid gap-2.5 sm:grid-cols-12 items-end border-b border-hairline pb-4">
          <Input
            label="New resume title"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g., ICU Nurse CV, Product Manager"
            wrapperClassName="sm:col-span-5"
          />
          <Select
            label="Field preset"
            value={newDomain}
            onChange={(e) => setNewDomain(e.target.value as DomainId)}
            wrapperClassName="sm:col-span-3"
          >
            {DOMAIN_PRESETS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
          <div className="flex gap-2 sm:col-span-4">
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={() => handleCreate(false)}
            >
              <Plus size={14} strokeWidth={1.5} />
              Blank
            </Button>
            <Button
              variant="secondary"
              size="md"
              className="flex-1"
              onClick={() => handleCreate(true)}
            >
              <Sparkles size={14} strokeWidth={1.5} />
              Sample
            </Button>
          </div>
        </div>

        {/* Saved Resumes Grid */}
        <div className="grid gap-3 sm:grid-cols-2">
          {resumes.map((doc) => {
            const isActive = doc.id === activeResume.id;
            const isRenaming = renamingId === doc.id;
            const preset = getDomainPreset(doc.domain);
            const strength = calculateResumeStrength(doc.data);
            const updatedLabel = doc.updatedAt
              ? new Date(doc.updatedAt).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                })
              : '';

            return (
              <div
                key={doc.id}
                className={`ui-transition flex flex-col justify-between rounded-card border p-4 ${
                  isActive
                    ? 'border-accent bg-accent-tint/25'
                    : 'border-hairline bg-canvas-surface hover:border-hairline-strong'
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
                        className="flex-1 rounded-control border border-accent bg-canvas-surface px-2.5 py-1 text-[13px] font-medium text-ink-primary focus:outline-none"
                      />
                    ) : (
                      <h4 className="font-display text-[14px] font-semibold text-ink-primary truncate">
                        {doc.name}
                      </h4>
                    )}

                    {isActive && (
                      <Badge tone="indigo">
                        <Check size={11} strokeWidth={2} />
                        Active
                      </Badge>
                    )}
                  </div>

                  <p className="mt-1 truncate text-[12px] text-ink-muted">
                    {doc.data.personalInfo.fullName || 'Untitled'} · {preset.shortName} ·{' '}
                    {doc.mode === 'cv' ? 'CV' : 'Resume'} · {strength.score}%
                  </p>
                </div>

                <div className="mt-3 flex items-center justify-between border-t border-hairline pt-2.5">
                  <span className="text-[12px] text-ink-muted">{updatedLabel}</span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title="Rename"
                      onClick={() => {
                        setRenamingId(doc.id);
                        setRenameDraft(doc.name);
                      }}
                      className="rounded-control p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                    >
                      <Pencil size={13} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      title="Duplicate"
                      onClick={() => handleDuplicate(doc.id)}
                      className="rounded-control p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                    >
                      <Copy size={13} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      title="Delete"
                      onClick={() => handleDelete(doc.id)}
                      className="rounded-control p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 size={13} strokeWidth={1.5} />
                    </button>
                    <Button
                      size="sm"
                      variant={isActive ? 'secondary' : 'primary'}
                      onClick={() => {
                        selectResume(doc.id);
                        onClose();
                      }}
                      className="ml-1"
                    >
                      {isActive ? 'Continue' : 'Open'}
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}
