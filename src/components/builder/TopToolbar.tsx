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
  Home,
  LogIn,
  LogOut,
  Moon,
  Pencil,
  Plus,
  Printer,
  ShieldCheck,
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

  return (
    <header className="no-print relative z-30 border-b border-slate-200 bg-white px-3 py-2.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:px-5">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        {/* Left: Brand + Resume Switcher */}
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setView('landing')}
            className="inline-flex items-center gap-2 rounded-xl px-2 py-1.5 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Back to CraftCV Home"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-xs">
              <FileText className="h-4 w-4" />
            </span>
            <span className="hidden font-display text-base font-bold tracking-tight text-slate-900 dark:text-white sm:inline">
              CraftCV
            </span>
            <Home className="h-3.5 w-3.5 text-slate-400 sm:hidden" />
          </button>

          {/* Multi-Resume Switcher Dropdown + Manage All Button */}
          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                setResumeMenuOpen((o) => !o);
                setExportMenuOpen(false);
              }}
              className="inline-flex max-w-[210px] items-center gap-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <span className="truncate">{activeResume.name}</span>
              <span className="rounded-md bg-indigo-100 px-1.5 py-0.5 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                {resumes.length}
              </span>
              <ChevronDown className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            </button>

            <button
              type="button"
              onClick={onOpenResumeManager}
              title="Manage all resumes or create a new resume"
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <FolderOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden md:inline">My Resumes</span>
            </button>

            {resumeMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setResumeMenuOpen(false)}
                />
                <div className="absolute left-0 top-full z-20 mt-2 w-72 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <div className="mb-1.5 flex items-center justify-between px-2 py-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      My Resumes ({resumes.length})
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
                      className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2 py-1 text-[11px] font-semibold text-white hover:bg-indigo-700"
                    >
                      <Plus className="h-3 w-3" />
                      New Blank
                    </button>
                  </div>

                  <div className="max-h-60 space-y-1 overflow-y-auto">
                    {resumes.map((doc) => {
                      const isActive = doc.id === activeResume.id;
                      const isRenaming = renamingId === doc.id;
                      return (
                        <div
                          key={doc.id}
                          className={`flex items-center justify-between gap-1.5 rounded-xl px-2.5 py-2 text-xs ${
                            isActive
                              ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-200'
                              : 'text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800'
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
                              className="flex-1 rounded border border-indigo-400 bg-white px-2 py-0.5 text-xs text-slate-900 focus:outline-none dark:bg-slate-950 dark:text-white"
                            />
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                selectResume(doc.id);
                                setResumeMenuOpen(false);
                              }}
                              className="flex flex-1 items-center gap-2 truncate text-left font-medium"
                            >
                              {isActive && <Check className="h-3.5 w-3.5 shrink-0 text-indigo-600" />}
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
                              className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-700"
                            >
                              <Pencil className="h-3 w-3" />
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
                              className="rounded p-1 text-slate-400 hover:bg-white hover:text-slate-700 dark:hover:bg-slate-700"
                            >
                              <Copy className="h-3 w-3" />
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
                              className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                            >
                              <Trash2 className="h-3 w-3" />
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
                    className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <FolderOpen className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                    Manage All / Create From Preset
                  </button>
                </div>
              </>
            )}
          </div>

          <span className="hidden items-center gap-1 text-[11px] font-medium text-teal-600 dark:text-teal-400 xl:inline-flex">
            <Check className="h-3 w-3" />
            Autosaved {savedTimeText}
          </span>
        </div>

        {/* Center/Right: Domain Preset, Resume vs CV toggle, Load Example, Theme, Export */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Domain Preset Selector */}
          <div className="flex items-center gap-1.5">
            <label htmlFor="domain-preset-select" className="sr-only">
              Profession Domain Preset
            </label>
            <select
              id="domain-preset-select"
              value={activeResume.domain}
              onChange={(e) => setDomainPreset(e.target.value as DomainId, true)}
              className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="Switching preset updates suggested sections, placeholders, and template"
            >
              {DOMAIN_PRESETS.map((d) => (
                <option key={d.id} value={d.id}>
                  Field: {d.name}
                </option>
              ))}
            </select>
          </div>

          {/* Resume vs CV mode toggle */}
          <div
            role="group"
            aria-label="Document mode"
            className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-0.5 dark:border-slate-700 dark:bg-slate-800"
          >
            <button
              type="button"
              onClick={() => setDocumentMode('resume')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                activeResume.mode === 'resume'
                  ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              1-Page Resume
            </button>
            <button
              type="button"
              onClick={() => setDocumentMode('cv')}
              className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                activeResume.mode === 'cv'
                  ? 'bg-white text-indigo-700 shadow-2xs dark:bg-slate-900 dark:text-indigo-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
              }`}
            >
              Multi-Page CV
            </button>
          </div>

          {/* Load Sample Data button */}
          <button
            type="button"
            onClick={() => loadExampleForDomain(activeResume.domain)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 dark:border-teal-900 dark:bg-teal-950/40 dark:text-teal-300"
            title="Populate realistic example content for the selected profession"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Load example</span>
          </button>

          {/* ATS Score Badge */}
          <button
            type="button"
            onClick={onOpenAtsPanel}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition ${
              atsScore >= 75
                ? 'border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                : atsScore >= 50
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300'
                  : 'border-rose-200 bg-rose-50 text-rose-800 hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-300'
            }`}
            title="Open CraftCV ATS Checker & Job Matcher"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>ATS {atsScore}</span>
          </button>

          {/* AI Resume Coach button */}
          <button
            type="button"
            onClick={onOpenAiAnalyzer}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
            title="Analyze resume with AI and get suggestions"
          >
            <Wand2 className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">AI Coach</span>
          </button>

          {/* User Account / Cloud Login */}
          {authUser ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setUserMenuOpen((o) => !o);
                  setExportMenuOpen(false);
                  setResumeMenuOpen(false);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                title={`Signed in as ${authUser.email}`}
              >
                {cloudSyncStatus === 'error' ? (
                  <CloudOff className="h-3.5 w-3.5 text-amber-500" />
                ) : (
                  <Cloud className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                )}
                <span className="hidden max-w-[90px] truncate md:inline">
                  {authUser.name.split(' ')[0]}
                </span>
              </button>

              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="border-b border-slate-100 px-2.5 py-2 dark:border-slate-800">
                      <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-white">
                        <User className="h-3.5 w-3.5 text-indigo-500" />
                        {authUser.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                        {authUser.email}
                      </p>
                      <p className="mt-1 text-[10px] font-medium text-teal-600 dark:text-teal-400">
                        {cloudSyncStatus === 'syncing'
                          ? 'Syncing to MongoDB Atlas...'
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
                      className="mt-1 flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      Sign Out
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => openAuthModal()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="Sign in to save your resumes to the cloud"
            >
              <LogIn className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          )}

          {/* Dark/Light Toggle */}
          <button
            type="button"
            onClick={toggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Export / Import Menu */}
          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              onClick={onDownloadPdf}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs ui-transition hover:bg-indigo-700"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setExportMenuOpen((o) => !o);
                setResumeMenuOpen(false);
              }}
              aria-label="More export and import options"
              className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <ChevronDown className="h-4 w-4" />
            </button>

            {exportMenuOpen && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setExportMenuOpen(false)}
                />
                <div className="absolute right-0 top-full z-20 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                  <button
                    type="button"
                    onClick={() => {
                      setExportMenuOpen(false);
                      onOpenPrintView();
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Printer className="h-4 w-4 text-slate-400" />
                    Full-Screen Print View
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      exportResumeAsJson(activeResume);
                      setExportMenuOpen(false);
                    }}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <FileJson className="h-4 w-4 text-indigo-500" />
                    Export Backup (.json)
                  </button>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-slate-700 hover:bg-slate-50 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    <Upload className="h-4 w-4 text-teal-500" />
                    Import Backup (.json)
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
        <div className="mt-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300">
          {importError}
        </div>
      )}
    </header>
  );
}
