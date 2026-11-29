import { useState } from 'react';
import { deleteUser } from 'firebase/auth';
import {
  Check,
  Copy,
  Download,
  History,
  MoreVertical,
  Pencil,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import { DOMAIN_PRESETS, getDomainPreset } from '../../data/domains';
import {
  permanentlyDeleteAccountResume,
  deleteAllAccountData,
  saveAccountResume,
} from '../../features/cloud/firestoreResumes';
import { enqueueOfflineOp } from '../../features/cloud/offlineQueue';
import { getTrashDaysLeft, isTrashExpired } from '../../features/cloud/syncEngine';
import { downloadDocx } from '../../features/download/docx';
import { firebaseAuth } from '../../lib/firebase';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { DomainId } from '../../types/resume';
import { calculateResumeStrength } from '../../utils/strengthCalculator';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { Badge, Button, Input, Modal, Select, Tabs } from '../ui';
import { VersionHistoryModal } from './VersionHistoryModal';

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
  const restoreDeletedResume = useResumeStore((s) => s.restoreDeletedResume);
  const permanentlyDeleteResume = useResumeStore((s) => s.permanentlyDeleteResume);
  const deleteAllUserData = useResumeStore((s) => s.deleteAllUserData);

  const authUser = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const [tab, setTab] = useState<'saved' | 'trash'>('saved');
  const [newName, setNewName] = useState('');
  const [newDomain, setNewDomain] = useState<DomainId>(activeResume.domain);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [menuOpenId, setMenuOpenId] = useState<string | null>(null);
  const [historyResumeId, setHistoryResumeId] = useState<string | null>(null);

  const savedResumes = resumes.filter((r) => !r.deletedAt);
  const trashedResumes = resumes.filter(
    (r) => Boolean(r.deletedAt) && !isTrashExpired(r.deletedAt)
  );

  const syncDoc = (id: string) => {
    if (!authUser?.id) return;
    const doc = useResumeStore.getState().resumes.find((r) => r.id === id);
    if (!doc) return;
    saveAccountResume(authUser.id, doc).catch(() => {
      enqueueOfflineOp({
        type: 'upsert',
        resumeId: doc.id,
        doc,
        queuedAt: new Date().toISOString(),
      });
    });
  };

  const handleCreate = (useSampleData: boolean) => {
    const preset = getDomainPreset(newDomain);
    const title = newName.trim() || `${preset.shortName} Resume ${savedResumes.length + 1}`;
    const createdId = createResume({
      name: title,
      domain: newDomain,
      useSampleData,
    });
    syncDoc(createdId);
    setNewName('');
    onClose();
  };

  const handleDuplicate = (id: string) => {
    const copyId = duplicateResume(id);
    syncDoc(copyId);
    setMenuOpenId(null);
  };

  const handleRenameCommit = (id: string) => {
    renameResume(id, renameDraft);
    setRenamingId(null);
    syncDoc(id);
  };

  const handleSoftDelete = (id: string) => {
    deleteResume(id);
    syncDoc(id);
    setMenuOpenId(null);
  };

  const handleRestore = (id: string) => {
    restoreDeletedResume(id);
    syncDoc(id);
    setTab('saved');
  };

  const handlePermanentDelete = (id: string) => {
    permanentlyDeleteResume(id);
    if (authUser?.id) {
      permanentlyDeleteAccountResume(authUser.id, id).catch(() => {
        enqueueOfflineOp({
          type: 'delete',
          resumeId: id,
          queuedAt: new Date().toISOString(),
        });
      });
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(COPY.privacy.deleteAccountConfirm)) return;
    const uid = authUser?.id;
    if (uid) {
      await deleteAllAccountData(uid).catch(() => {});
      if (firebaseAuth.currentUser) {
        await deleteUser(firebaseAuth.currentUser).catch(() => {});
      }
    }
    deleteAllUserData();
    logout();
    onClose();
  };

  return (
    <>
      <Modal
        open={open}
        onClose={onClose}
        title={COPY.manager.title(savedResumes.length)}
        subtitle={COPY.manager.subtitle}
        maxWidthClass="max-w-3xl"
      >
        <div className="space-y-4">
          <Tabs
            activeId={tab}
            onChange={setTab}
            items={[
              { id: 'saved', label: `${COPY.cloud.manager.savedTab} (${savedResumes.length})` },
              { id: 'trash', label: `${COPY.cloud.trash.tab} (${trashedResumes.length})` },
            ]}
            className="w-full"
          />

          {tab === 'saved' ? (
            <div className="space-y-4">
              {/* Create Row */}
              <div className="grid gap-2.5 sm:grid-cols-12 items-end border-b border-hairline pb-4">
                <Input
                  label={COPY.manager.newNameLabel}
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder={COPY.manager.newNamePlaceholder}
                  wrapperClassName="sm:col-span-5"
                />
                <Select
                  label={COPY.manager.fieldLabel}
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
                    {COPY.manager.blankButton}
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    className="flex-1"
                    onClick={() => handleCreate(true)}
                  >
                    <Sparkles size={14} strokeWidth={1.5} />
                    {COPY.manager.sampleButton}
                  </Button>
                </div>
              </div>

              {/* Saved Resumes Grid with Thumbnails */}
              <div className="grid gap-3 sm:grid-cols-2">
                {savedResumes.map((doc) => {
                  const isActive = doc.id === activeResume.id;
                  const isRenaming = renamingId === doc.id;
                  const isMenuOpen = menuOpenId === doc.id;
                  const preset = getDomainPreset(doc.domain);
                  const strength = calculateResumeStrength(doc.data);
                  const updatedLabel = doc.updatedAt
                    ? new Date(doc.updatedAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : '';

                  return (
                    <div
                      key={doc.id}
                      className={`ui-transition relative flex gap-3 rounded-card border p-3 ${
                        isActive
                          ? 'border-accent bg-accent-tint/25'
                          : 'border-hairline bg-canvas-surface hover:border-hairline-strong'
                      }`}
                    >
                      {/* Thumbnail */}
                      <button
                        type="button"
                        onClick={() => {
                          selectResume(doc.id);
                          onClose();
                        }}
                        className="relative h-24 w-16 shrink-0 overflow-hidden rounded border border-hairline bg-white cursor-pointer"
                        aria-label={`${COPY.common.open} ${doc.name}`}
                      >
                        <div
                          className="pointer-events-none origin-top-left bg-white"
                          style={{
                            width: '794px',
                            height: '1123px',
                            transform: 'scale(0.082)',
                          }}
                        >
                          <TemplateRenderer
                            data={doc.data}
                            customization={doc.customization}
                            mode={doc.mode}
                          />
                        </div>
                      </button>

                      {/* Details & Menu */}
                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-1.5">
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
                                className="flex-1 rounded-control border border-accent bg-canvas-surface px-2 py-0.5 text-[13px] font-medium text-ink-primary focus:outline-none"
                              />
                            ) : (
                              <h4 className="font-display text-[14px] font-semibold text-ink-primary truncate">
                                {doc.name}
                              </h4>
                            )}

                            <div className="relative shrink-0">
                              <button
                                type="button"
                                onClick={() => setMenuOpenId(isMenuOpen ? null : doc.id)}
                                aria-label={COPY.cloud.manager.menuLabel}
                                className="rounded-control p-1 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                              >
                                <MoreVertical size={14} strokeWidth={1.5} />
                              </button>

                              {isMenuOpen && (
                                <>
                                  <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setMenuOpenId(null)}
                                  />
                                  <div className="absolute right-0 top-full z-20 mt-1 w-40 rounded-card border border-hairline bg-canvas-surface p-1 shadow-lg">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        setRenamingId(doc.id);
                                        setRenameDraft(doc.name);
                                      }}
                                      className="flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[12px] text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
                                    >
                                      <Pencil size={12} />
                                      {COPY.common.rename}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleDuplicate(doc.id)}
                                      className="flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[12px] text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
                                    >
                                      <Copy size={12} />
                                      {COPY.common.duplicate}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        void downloadDocx(doc, doc.name);
                                      }}
                                      className="flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[12px] text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
                                    >
                                      <Download size={12} />
                                      {COPY.cloud.manager.download}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setMenuOpenId(null);
                                        setHistoryResumeId(doc.id);
                                      }}
                                      className="flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[12px] text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
                                    >
                                      <History size={12} />
                                      {COPY.cloud.manager.history}
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => handleSoftDelete(doc.id)}
                                      className="flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[12px] text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 cursor-pointer"
                                    >
                                      <Trash2 size={12} />
                                      {COPY.common.delete}
                                    </button>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          <p className="mt-0.5 truncate text-[12px] text-ink-muted">
                            {preset.shortName} · {strength.score}%
                          </p>
                          <p className="mt-0.5 text-[11px] text-ink-subtle">
                            {COPY.cloud.manager.lastEdited(updatedLabel)}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between gap-2">
                          {isActive ? (
                            <Badge tone="indigo">
                              <Check size={11} strokeWidth={2} />
                              {COPY.manager.activeBadge}
                            </Badge>
                          ) : (
                            <span />
                          )}
                          <Button
                            size="sm"
                            variant={isActive ? 'secondary' : 'primary'}
                            onClick={() => {
                              selectResume(doc.id);
                              onClose();
                            }}
                          >
                            {isActive ? COPY.common.continue : COPY.common.open}
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            /* Recently deleted tab */
            <div className="space-y-2.5">
              {trashedResumes.length === 0 ? (
                <div className="rounded-card border border-dashed border-hairline p-8 text-center text-[13px] text-ink-muted">
                  {COPY.cloud.trash.empty}
                </div>
              ) : (
                <div className="divide-y divide-hairline rounded-card border border-hairline">
                  {trashedResumes.map((doc) => {
                    const daysLeft = getTrashDaysLeft(doc.deletedAt);
                    return (
                      <div
                        key={doc.id}
                        className="flex flex-wrap items-center justify-between gap-3 bg-canvas-surface px-4 py-3"
                      >
                        <div className="min-w-0">
                          <p className="text-[13px] font-medium text-ink-primary truncate">
                            {doc.name}
                          </p>
                          <p className="text-[11px] text-ink-muted">
                            {COPY.cloud.trash.daysLeft(daysLeft)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleRestore(doc.id)}
                          >
                            <RotateCcw size={13} strokeWidth={1.5} />
                            {COPY.cloud.trash.restore}
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handlePermanentDelete(doc.id)}
                          >
                            {COPY.cloud.trash.deleteForever}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Privacy note & Delete my account */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-3 text-[11px] text-ink-muted">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="shrink-0 text-teal-500" />
              {COPY.privacy.note}
            </span>
            {authUser && (
              <button
                type="button"
                onClick={() => void handleDeleteAccount()}
                className="font-medium text-red-600 hover:underline dark:text-red-400 cursor-pointer"
              >
                {COPY.privacy.deleteAccount}
              </button>
            )}
          </div>
        </div>
      </Modal>

      <VersionHistoryModal
        open={Boolean(historyResumeId)}
        resumeId={historyResumeId}
        onClose={() => setHistoryResumeId(null)}
      />
    </>
  );
}
