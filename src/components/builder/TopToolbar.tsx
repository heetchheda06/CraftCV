import { useRef, useState } from 'react';
import {
  Check,
  ChevronDown,
  Cloud,
  CloudOff,
  Copy,
  Download,
  FileJson,
  FileText,
  FolderOpen,
  LogIn,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Printer,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  User,
  Wand2,
} from 'lucide-react';
import { DOMAIN_PRESETS } from '../../data/domains';
import { api } from '../../services/api';
import { useAuthStore } from '../../store/useAuthStore';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { DomainId } from '../../types/resume';
import { exportResumeAsJson, parseImportedResumeJson } from '../../utils/exportJson';
import { Button } from '../ui';

interface TopToolbarProps {
  onDownloadPdf: () => void;
  onOpenPrintView: () => void;
  onOpenAiAnalyzer: () => void;
  onOpenResumeManager: () => void;
  onOpenAtsPanel: () => void;
  atsScore: number;
}

export function TopToolbar({
  onDownloadPdf,
  onOpenPrintView,
  onOpenAiAnalyzer,
  onOpenResumeManager,
  onOpenAtsPanel,
  atsScore,
}: TopToolbarProps) {
  const activeResume = useActiveResume();
  const resumes = useResumeStore((s) => s.resumes);
  const darkMode = useResumeStore((s) => s.darkMode);
  const lastSavedAt = useResumeStore((s) => s.lastSavedAt);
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
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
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
    setExportMenuOpen(false);
  };

  const savedTimeText = lastSavedAt
    ? new Date(lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Saved';

  const atsBadgeDot =
    atsScore >= 75
      ? 'bg-emerald-500'
      : atsScore >= 50
        ? 'bg-amber-500'
        : 'bg-red-500';

  const closeAllMenus = () => {
    setResumeMenuOpen(false);
    setOptionsMenuOpen(false);
    setExportMenuOpen(false);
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
            title="Back to CraftCV home"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-control bg-accent text-white">
              <FileText size={15} strokeWidth={1.5} />
            </span>
            <span className="hidden font-display text-[15px] font-semibold tracking-tight text-ink-primary sm:inline">
              CraftCV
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
              title="Switch or rename resume"
              className="ui-transition inline-flex h-8 max-w-[160px] sm:max-w-[220px] items-center gap-1.5 rounded-control px-2 text-[13px] font-medium text-ink-primary hover:bg-canvas-subtle cursor-pointer"
            >
              <span className="truncate">{activeResume.name}</span>
              <ChevronDown size={14} strokeWidth={1.5} className="shrink-0 text-ink-muted" />
            </button>

            <button
              type="button"
              onClick={onOpenResumeManager}
              title={`Manage all resumes (${resumes.length})`}
              aria-label="Manage all resumes"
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
                      Resumes ({resumes.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const newId = createResume({
                          name: `Resume ${resumes.length + 1}`,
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
                      New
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
                              title="Rename"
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
                              title="Duplicate"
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
                              title="Delete"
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

                  <button
                    type="button"
                    onClick={() => {
                      setResumeMenuOpen(false);
                      onOpenResumeManager();
                    }}
                    className="ui-transition mt-1.5 flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
                  >
                    <FolderOpen size={13} strokeWidth={1.5} />
                    Manage all resumes
                  </button>
                </div>
              </>
            )}
          </div>

          <span className="hidden items-center gap-1 text-[12px] text-ink-muted xl:inline-flex">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-400" />
            Saved {savedTimeText}
          </span>
        </div>

        {/* Right: Clean Icon Buttons + Field/Mode Popover + Primary Export CTA */}
        <div className="flex items-center gap-1.5">
          {/* Document Setup Popover (Field preset, 1-page vs CV mode, Example data) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                const next = !optionsMenuOpen;
                closeAllMenus();
                setOptionsMenuOpen(next);
              }}
              title="Field preset, Resume/CV mode & sample content"
              className="ui-transition inline-flex h-8 items-center gap-1.5 rounded-control border border-hairline bg-canvas-surface px-2.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <SlidersHorizontal size={14} strokeWidth={1.5} />
              <span className="hidden md:inline">
                {activeResume.mode === 'cv' ? 'CV' : 'Resume'} ·{' '}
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
                      Profession preset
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
                    <p className="mb-1 text-[12px] font-medium text-ink-secondary">Format length</p>
                    <div
                      role="group"
                      aria-label="Document mode"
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
                        1-Page Resume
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
                        Multi-Page CV
                      </button>
                    </div>
                  </div>

                  <div className="border-t border-hairline pt-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        loadExampleForDomain(activeResume.domain);
                        setOptionsMenuOpen(false);
                      }}
                      className="ui-transition flex w-full items-center justify-center gap-1.5 rounded-control border border-hairline py-1.5 text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                    >
                      <Sparkles size={14} strokeWidth={1.5} className="text-accent" />
                      Fill sample content for field
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* ATS Score Badge */}
          <button
            type="button"
            onClick={onOpenAtsPanel}
            title="Toggle CraftCV ATS Checker & Job Matcher"
            className="ui-transition inline-flex h-8 items-center gap-1.5 rounded-control border border-hairline bg-canvas-surface px-2.5 text-[12px] font-medium text-ink-primary hover:bg-canvas-subtle cursor-pointer"
          >
            <span className={`h-2 w-2 rounded-full ${atsBadgeDot}`} aria-hidden="true" />
            <ShieldCheck size={15} strokeWidth={1.5} className="text-ink-secondary" />
            <span>ATS {atsScore}</span>
          </button>

          {/* AI Coach Icon Button */}
          <button
            type="button"
            onClick={onOpenAiAnalyzer}
            title="AI Resume Coach"
            aria-label="Open AI Resume Coach"
            className="ui-transition inline-flex h-8 w-8 sm:w-auto sm:px-2.5 items-center justify-center gap-1.5 rounded-control text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
          >
            <Wand2 size={16} strokeWidth={1.5} />
            <span className="hidden lg:inline">AI Coach</span>
          </button>

          {/* Cloud Auth Icon Button */}
          {authUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  const next = !userMenuOpen;
                  closeAllMenus();
                  setUserMenuOpen(next);
                }}
                title={`Signed in as ${authUser.email}`}
                aria-label="Account menu"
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
                          ? 'Syncing to cloud...'
                          : cloudSyncStatus === 'error'
                            ? 'Cloud sync paused'
                            : 'Cloud sync active'}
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
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              title="Sign in to sync resumes"
              aria-label="Sign in"
              className="ui-transition inline-flex h-8 w-8 sm:w-auto sm:px-2.5 items-center justify-center gap-1.5 rounded-control text-[12px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <LogIn size={16} strokeWidth={1.5} />
              <span className="hidden lg:inline">Sign in</span>
            </button>
          )}

          {/* Dark / Light Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
          >
            {darkMode ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
          </button>

          {/* Primary Export CTA + More Menu */}
          <div className="relative flex items-center gap-1 pl-1">
            <Button variant="primary" size="sm" onClick={onDownloadPdf}>
              <Download size={15} strokeWidth={1.5} />
              <span className="hidden sm:inline">Export PDF</span>
              <span className="sm:hidden">PDF</span>
            </Button>

            <button
              type="button"
              onClick={() => {
                const next = !exportMenuOpen;
                closeAllMenus();
                setExportMenuOpen(next);
              }}
              title="Print & JSON backup options"
              aria-label="More export and import options"
              className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control border border-hairline bg-canvas-surface text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <ChevronDown size={14} strokeWidth={1.5} />
            </button>

            {exportMenuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={closeAllMenus} />
                <div className="absolute right-0 top-full z-20 mt-1.5 w-52 rounded-card border border-hairline bg-canvas-surface p-1.5 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onOpenPrintView();
                    }}
                    className="ui-transition flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[13px] text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                  >
                    <Printer size={15} strokeWidth={1.5} />
                    Print preview
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportResumeAsJson(activeResume);
                      setExportMenuOpen(false);
                    }}
                    className="ui-transition flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[13px] text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                  >
                    <FileJson size={15} strokeWidth={1.5} />
                    Export JSON backup
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="ui-transition flex w-full items-center gap-2 rounded-control px-2.5 py-1.5 text-left text-[13px] text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
                  >
                    <Upload size={15} strokeWidth={1.5} />
                    Import JSON backup
                  </button>
                </div>
              </>
            )}
          </div>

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
