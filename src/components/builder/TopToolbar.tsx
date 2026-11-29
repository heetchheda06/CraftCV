import { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Cloud,
  CloudOff,
  Compass,
  Copy,
  FileText,
  FileUp,
  FolderOpen,
  Link2,
  LogIn,
  LogOut,
  Moon,
  Pencil,
  Plus,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  User,
  Wand2,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import { DOMAIN_PRESETS } from '../../data/domains';
import { DownloadMenu } from '../../features/download/DownloadMenu';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { DomainId } from '../../types/resume';
import { parseImportedResumeJson } from '../../utils/exportJson';

interface TopToolbarProps {
  printRef: React.RefObject<HTMLDivElement | null>;
  pageCount: number;
  onSaveNow: () => void;
  onDownloadPdf: () => void;
  onOpenPrintView: () => void;
  onOpenAiAnalyzer: () => void;
  onOpenResumeManager: () => void;
  onOpenAtsPanel: () => void;
  onOpenFieldPicker: () => void;
  onOpenResumeImport: () => void;
  onOpenLinkedInImport: () => void;
  atsScore: number;
}

export function TopToolbar({
  printRef,
  pageCount,
  onSaveNow,
  onDownloadPdf,
  onOpenPrintView,
  onOpenAiAnalyzer,
  onOpenResumeManager,
  onOpenAtsPanel,
  onOpenFieldPicker,
  onOpenResumeImport,
  onOpenLinkedInImport,
  atsScore,
}: TopToolbarProps) {
  const activeResume = useActiveResume();
  const allResumes = useResumeStore((s) => s.resumes);
  const resumes = [...allResumes]
    .filter((r) => !r.deletedAt)
    .sort((a, b) => (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0));
  const darkMode = useResumeStore((s) => s.darkMode);
  const setView = useResumeStore((s) => s.setView);
  const toggleDarkMode = useResumeStore((s) => s.toggleDarkMode);
  const selectResume = useResumeStore((s) => s.selectResume);
  const createResume = useResumeStore((s) => s.createResume);
  const duplicateResume = useResumeStore((s) => s.duplicateResume);
  const renameResume = useResumeStore((s) => s.renameResume);
  const deleteResume = useResumeStore((s) => s.deleteResume);
  const importResume = useResumeStore((s) => s.importResume);
  const setDomainPreset = useResumeStore((s) => s.setDomainPreset);
  const setDocumentMode = useResumeStore((s) => s.setDocumentMode);
  const loadExampleForDomain = useResumeStore((s) => s.loadExampleForDomain);

  const authUser = useAuthStore((s) => s.user);
  const authToken = useAuthStore((s) => s.token);
  const cloudSyncStatus = useAuthStore((s) => s.cloudSyncStatus);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const logout = useAuthStore((s) => s.logout);

  const [resumeMenuOpen, setResumeMenuOpen] = useState(false);
  const [optionsMenuOpen, setOptionsMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [importError, setImportError] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const res = await parseImportedResumeJson(file);
    if (!res.ok) {
      setImportError(res.error);
      setTimeout(() => setImportError(null), 5000);
      return;
    }
    importResume(res.doc);
  };

  const statusText = !authUser
    ? COPY.cloud.status.guest
    : cloudSyncStatus === 'syncing'
      ? COPY.cloud.status.saving
      : cloudSyncStatus === 'offline'
        ? COPY.cloud.status.offline
        : cloudSyncStatus === 'error'
          ? COPY.cloud.status.error
          : COPY.cloud.status.saved;

  const statusDotClass = !authUser
    ? 'bg-ink-subtle'
    : cloudSyncStatus === 'syncing'
      ? 'bg-accent animate-pulse'
      : cloudSyncStatus === 'offline'
        ? 'bg-amber-500'
        : cloudSyncStatus === 'error'
          ? 'bg-red-500'
          : 'bg-teal-500';

  const atsBadgeDot =
    atsScore >= 75
      ? 'bg-emerald-500'
      : atsScore >= 50
        ? 'bg-amber-500'
        : 'bg-red-500';

  const closeAllMenus = () => {
    setResumeMenuOpen(false);
    setOptionsMenuOpen(false);
    setUserMenuOpen(false);
  };

  return (
    <header className="no-print relative z-30 border-b border-hairline bg-canvas-surface px-3 sm:px-5">
      <div className="mx-auto flex h-[52px] items-center justify-between gap-2">
        {/* Left: Minimal Brand + Resume Name Switcher */}
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="ui-transition inline-flex items-center gap-2 rounded-control px-1.5 py-1 hover:bg-canvas-subtle cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
            title={COPY.toolbar.homeTooltip}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-control bg-accent text-white">
              <FileText size={15} strokeWidth={1.5} />
            </span>
            <span className="hidden font-display text-[15px] font-semibold tracking-tight text-ink-primary sm:inline">
              {COPY.brand}
            </span>
          </button>

          <span className="text-hairline-strong hidden sm:inline">/</span>

          {/* Resume Switcher */}
          <div className="relative flex items-center gap-1 min-w-0">
            <button
              type="button"
              onClick={() => {
                const next = !resumeMenuOpen;
                closeAllMenus();
                setResumeMenuOpen(next);
              }}
              title={COPY.toolbar.switchTooltip}
              className="ui-transition inline-flex h-8 max-w-[160px] sm:max-w-[220px] items-center gap-1.5 rounded-control px-2 text-[13px] font-medium text-ink-primary hover:bg-canvas-subtle cursor-pointer"
            >
              <span className="truncate">{activeResume.name}</span>
              <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-ink-muted" />
            </button>

            <button
              type="button"
              onClick={() => {
                const newId = createResume({
                  name: COPY.toolbar.defaultNewName(resumes.length + 1),
                  domain: activeResume.domain,
                  useSampleData: false,
                });
                if (authToken) {
                  const created = useResumeStore
                    .getState()
                    .resumes.find((r) => r.id === newId);
                  if (created) api.upsertResume(authToken, created).catch(() => {});
                }
              }}
              className="ui-transition hidden sm:inline-flex h-8 items-center gap-1 rounded-control border border-hairline px-2.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <Plus size={13} strokeWidth={1.75} />
              New resume
            </button>

            <button
              type="button"
              onClick={onOpenResumeManager}
              title={COPY.toolbar.manageResumesTooltip(resumes.length)}
              aria-label={COPY.toolbar.manageResumesLabel}
              className="ui-transition hidden sm:inline-flex h-8 w-8 items-center justify-center rounded-control text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <FolderOpen size={16} strokeWidth={1.5} />
            </button>

            {resumeMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={closeAllMenus} />
                <div className="absolute left-0 top-full z-20 mt-1.5 w-72 rounded-card border border-hairline bg-canvas-surface p-2 shadow-lg">
                  <div className="mb-1.5 flex items-center justify-between px-2 py-1">
                    <span className="text-[12px] font-medium text-ink-muted">
                      {COPY.toolbar.resumesHeading(resumes.length)}
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const newId = createResume({
                          name: COPY.toolbar.defaultNewName(resumes.length + 1),
                          domain: activeResume.domain,
                          useSampleData: false,
                        });
                        if (authToken) {
                          const created = useResumeStore
                            .getState()
                            .resumes.find((r) => r.id === newId);
                          if (created) api.upsertResume(authToken, created).catch(() => {});
                        }
                        setResumeMenuOpen(false);
                      }}
                      className="ui-transition inline-flex items-center gap-1 rounded-control bg-accent px-2 py-1 text-[12px] font-medium text-white hover:bg-accent-hover cursor-pointer"
                    >
                      <Plus size={12} strokeWidth={1.75} />
                      {COPY.toolbar.newResume}
                    </button>
                  </div>

                  <div className="max-h-56 space-y-0.5 overflow-y-auto custom-scrollbar">
                    {resumes.map((doc) => {
                      const isActive = doc.id === activeResume.id;
                      const isRenaming = renamingId === doc.id;
                      return (
                        <div
                          key={doc.id}
                          className={`ui-transition flex items-center justify-between gap-1.5 rounded-control px-2.5 py-1.5 text-[13px] ${
                            isActive
                              ? 'bg-accent-tint text-ink-primary'
                              : 'text-ink-secondary hover:bg-canvas-subtle'
                          }`}
                        >
                          {isRenaming ? (
                            <input
                              type="text"
                              autoFocus
                              value={renameDraft}
                              onChange={(e) => setRenameDraft(e.target.value)}
                              onBlur={() => {
                                renameResume(doc.id, renameDraft);
                                setRenamingId(null);
                                if (authToken) {
                                  const updated = useResumeStore
                                    .getState()
                                    .resumes.find((r) => r.id === doc.id);
                                  if (updated) api.upsertResume(authToken, updated).catch(() => {});
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  renameResume(doc.id, renameDraft);
                                  setRenamingId(null);
                                  if (authToken) {
                                    const updated = useResumeStore
                                      .getState()
                                      .resumes.find((r) => r.id === doc.id);
                                    if (updated) api.upsertResume(authToken, updated).catch(() => {});
                                  }
                                }
                              }}
                              className="flex-1 rounded border border-accent bg-canvas-surface px-2 py-0.5 text-[12px] text-ink-primary focus:outline-none"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                selectResume(doc.id);
                                setResumeMenuOpen(false);
                              }}
                              className="flex flex-1 items-center gap-2 truncate text-left font-medium cursor-pointer"
                            >
                              {isActive && <Check size={14} strokeWidth={1.75} className="shrink-0 text-accent" />}
                              <span className="truncate">{doc.name}</span>
                            </button>
                          )}

                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              title={COPY.common.rename}
                              onClick={() => {
                                setRenamingId(doc.id);
                                setRenameDraft(doc.name);
                              }}
                              className="rounded p-1 text-ink-muted hover:bg-canvas-surface hover:text-ink-primary cursor-pointer"
                            >
                              <Pencil size={12} strokeWidth={1.5} />
                            </button>
                            <button
                              type="button"
                              title={COPY.common.duplicate}
                              onClick={() => {
                                const copyId = duplicateResume(doc.id);
                                if (authToken) {
                                  const copy = useResumeStore
                                    .getState()
                                    .resumes.find((r) => r.id === copyId);
                                  if (copy) api.upsertResume(authToken, copy).catch(() => {});
                                }
                              }}
                              className="rounded p-1 text-ink-muted hover:bg-canvas-surface hover:text-ink-primary cursor-pointer"
                            >
                              <Copy size={12} strokeWidth={1.5} />
                            </button>
                            <button
                              type="button"
                              title={COPY.common.delete}
                              onClick={() => {
                                deleteResume(doc.id);
                                if (authToken) {
                                  api.deleteResume(authToken, doc.id).catch(() => {});
                                }
                              }}
                              className="rounded p-1 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/40 cursor-pointer"
                            >
                              <Trash2 size={12} strokeWidth={1.5} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-2 flex items-center gap-1.5 border-t border-hairline pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        const newId = createResume({
                          name: COPY.toolbar.defaultNewName(resumes.length + 1),
                          domain: activeResume.domain,
                          useSampleData: false,
                        });
                        if (authToken) {
                          const created = useResumeStore
                            .getState()
                            .resumes.find((r) => r.id === newId);
                          if (created) api.upsertResume(authToken, created).catch(() => {});
                        }
                        setResumeMenuOpen(false);
                      }}
                      className="ui-transition flex flex-1 items-center justify-center gap-1 rounded-control bg-accent py-1.5 text-[12px] font-medium text-white hover:bg-accent-hover cursor-pointer"
                    >
                      <Plus size={13} strokeWidth={1.75} />
                      New resume
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setResumeMenuOpen(false);
                        onOpenResumeManager();
                      }}
                      className="ui-transition flex flex-1 items-center justify-center gap-1.5 rounded-control border border-hairline py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
                    >
                      <FolderOpen size={13} strokeWidth={1.5} />
                      All resumes
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onSaveNow}
            className="ui-transition inline-flex h-7 items-center gap-1 rounded-control border border-hairline bg-canvas-surface px-2.5 text-[12px] font-medium text-ink-primary hover:bg-canvas-subtle cursor-pointer"
          >
            {COPY.cloud.saveButton}
          </button>

          <span className="hidden items-center gap-1.5 text-[12px] text-ink-muted xl:inline-flex">
            <span className={`h-1.5 w-1.5 rounded-full ${statusDotClass}`} />
            {statusText}
          </span>
        </div>

        {/* Right: Clean Icon Buttons + Field/Mode Popover + Primary Export CTA */}
        <div className="flex items-center gap-1.5">
          {/* Document Setup Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                const next = !optionsMenuOpen;
                closeAllMenus();
                setOptionsMenuOpen(next);
              }}
              title={COPY.toolbar.setupTooltip}
              className="ui-transition inline-flex h-8 items-center gap-1.5 rounded-control border border-hairline bg-canvas-surface px-2.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <SlidersHorizontal size={14} strokeWidth={1.5} />
              <span className="hidden md:inline">
                {activeResume.mode === 'cv' ? COPY.toolbar.cvShort : COPY.toolbar.resumeShort} ·{' '}
                {DOMAIN_PRESETS.find((d) => d.id === activeResume.domain)?.shortName ?? 'General'}
              </span>
              <ChevronDown size={13} strokeWidth={1.5} className="text-ink-muted" />
            </button>

            {optionsMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={closeAllMenus} />
                <div className="absolute right-0 top-full z-20 mt-1.5 w-72 rounded-card border border-hairline bg-canvas-surface p-3.5 shadow-lg space-y-3.5">
                  <div>
                    <label
                      htmlFor="domain-preset-select"
                      className="mb-1 block text-[12px] font-medium text-ink-secondary"
                    >
                      {COPY.toolbar.fieldLabel}
                    </label>
                    <select
                      id="domain-preset-select"
                      value={activeResume.domain}
                      onChange={(e) => setDomainPreset(e.target.value as DomainId, true)}
                      className="h-9 w-full rounded-control border border-hairline bg-canvas-surface px-2.5 text-[13px] text-ink-primary focus:border-accent focus:outline-none"
                    >
                      {DOMAIN_PRESETS.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <p className="mb-1 text-[12px] font-medium text-ink-secondary">{COPY.toolbar.lengthLabel}</p>
                    <div
                      role="group"
                      aria-label={COPY.toolbar.lengthLabel}
                      className="grid grid-cols-2 gap-1 rounded-control border border-hairline bg-canvas-subtle p-1"
                    >
                      <button
                        type="button"
                        onClick={() => setDocumentMode('resume')}
                        className={`ui-transition rounded-[6px] py-1 text-[12px] font-medium cursor-pointer ${
                          activeResume.mode === 'resume'
                            ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                            : 'text-ink-muted hover:text-ink-primary'
                        }`}
                      >
                        {COPY.toolbar.resumeLength}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDocumentMode('cv')}
                        className={`ui-transition rounded-[6px] py-1 text-[12px] font-medium cursor-pointer ${
                          activeResume.mode === 'cv'
                            ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                            : 'text-ink-muted hover:text-ink-primary'
                        }`}
                      >
                        {COPY.toolbar.cvLength}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5 border-t border-hairline pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsMenuOpen(false);
                        onOpenFieldPicker();
                      }}
                      className="ui-transition flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                    >
                      <Compass size={14} strokeWidth={1.5} className="text-accent" />
                      {COPY.fieldPicker.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        loadExampleForDomain(activeResume.domain);
                        setOptionsMenuOpen(false);
                      }}
                      className="ui-transition flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                    >
                      <Sparkles size={14} strokeWidth={1.5} className="text-accent" />
                      {COPY.toolbar.loadSample}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsMenuOpen(false);
                        onOpenResumeImport();
                      }}
                      className="ui-transition flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                    >
                      <FileUp size={14} strokeWidth={1.5} className="text-accent" />
                      {COPY.resumeImport.builderButton}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setOptionsMenuOpen(false);
                        onOpenLinkedInImport();
                      }}
                      className="ui-transition flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                    >
                      <Link2 size={14} strokeWidth={1.5} className="text-accent" />
                      {COPY.linkedinImport.button}
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Job-ready Check Badge */}
          <button
            type="button"
            onClick={onOpenAtsPanel}
            title={COPY.toolbar.jobReadyTooltip}
            className="ui-transition inline-flex h-8 items-center gap-1.5 rounded-control border border-hairline bg-canvas-surface px-2.5 text-[12px] font-medium text-ink-primary hover:bg-canvas-subtle cursor-pointer"
          >
            <span className={`h-2 w-2 rounded-full ${atsBadgeDot}`} aria-hidden="true" />
            <ShieldCheck size={15} strokeWidth={1.5} className="text-ink-secondary" />
            <span>{COPY.toolbar.jobReadyBadge(atsScore)}</span>
          </button>

          {/* Writing Help Button */}
          <button
            type="button"
            onClick={onOpenAiAnalyzer}
            title={COPY.toolbar.writingHelperTooltip}
            aria-label={COPY.toolbar.writingHelperTooltip}
            className="ui-transition inline-flex h-8 w-8 sm:w-auto sm:px-2.5 items-center justify-center gap-1.5 rounded-control text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
          >
            <Wand2 size={16} strokeWidth={1.5} />
            <span className="hidden lg:inline">{COPY.toolbar.writingHelper}</span>
          </button>

          {/* Account Button */}
          {authUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !userMenuOpen;
                  closeAllMenus();
                  setUserMenuOpen(next);
                }}
                title={COPY.toolbar.signedInAs(authUser.email)}
                aria-label={COPY.toolbar.accountMenuLabel}
                className="ui-transition inline-flex h-8 items-center gap-1.5 rounded-control px-2 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
              >
                {cloudSyncStatus === 'error' ? (
                  <CloudOff size={16} strokeWidth={1.5} className="text-amber-500" />
                ) : (
                  <Cloud size={16} strokeWidth={1.5} className="text-teal-500" />
                )}
                <span className="hidden max-w-[80px] truncate xl:inline">
                  {authUser.name.split(' ')[0]}
                </span>
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-10" onClick={closeAllMenus} />
                  <div className="absolute right-0 top-full z-20 mt-1.5 w-56 rounded-card border border-hairline bg-canvas-surface p-2 shadow-lg">
                    <div className="border-b border-hairline px-2.5 py-2">
                      <p className="flex items-center gap-1.5 text-[13px] font-medium text-ink-primary">
                        <User size={14} strokeWidth={1.5} className="text-accent" />
                        {authUser.name}
                      </p>
                      <p className="truncate text-[12px] text-ink-muted">{authUser.email}</p>
                      <p className="mt-1 text-[11px] text-teal-600 dark:text-teal-400">
                        {cloudSyncStatus === 'syncing'
                          ? COPY.toolbar.savingStatus
                          : cloudSyncStatus === 'error'
                            ? COPY.toolbar.savingPaused
                            : COPY.toolbar.savingActive}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setUserMenuOpen(false);
                      }}
                      className="ui-transition mt-1 flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[12px] font-medium text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <LogOut size={14} strokeWidth={1.5} />
                      {COPY.common.signOut}
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              title={COPY.toolbar.signInTooltip}
              aria-label={COPY.common.signIn}
              className="ui-transition inline-flex h-8 w-8 sm:w-auto sm:px-2.5 items-center justify-center gap-1.5 rounded-control text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <LogIn size={16} strokeWidth={1.5} />
              <span className="hidden lg:inline">{COPY.common.signIn}</span>
            </button>
          )}

          {/* Dark / Light Button */}
          <button
            type="button"
            onClick={toggleDarkMode}
            title={darkMode ? COPY.common.lightMode : COPY.common.darkMode}
            aria-label={darkMode ? COPY.common.lightMode : COPY.common.darkMode}
            className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
          >
            {darkMode ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
          </button>

          {/* Primary Download Menu */}
          <DownloadMenu
            printRef={printRef}
            pageCount={pageCount}
            onDownloadPdf={onDownloadPdf}
            onOpenPrintView={onOpenPrintView}
            onTriggerBackupUpload={() => fileInputRef.current?.click()}
          />

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>

      {importError && (
        <div className="mb-2 rounded-control border border-red-200 bg-red-50 px-3 py-1.5 text-[12px] text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
          {importError}
        </div>
      )}
    </header>
  );
}
