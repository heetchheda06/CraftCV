import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_SECTION_ORDER } from '../data/customizationOptions';
import { getDomainPreset } from '../data/domains';
import { buildResumeDataFromPack, getProfessionPack } from '../data/packs';
import { pickInitialActiveResume, sanitizeResumeDocument } from '../features/cloud/resumeLoader';
import { appendVersionSnapshot } from '../features/cloud/syncEngine';
import {
  createDefaultCustomization,
  createEmptyResumeData,
  getSampleResumeData,
} from '../data/sampleResumes';
import type {
  DocumentMode,
  DomainId,
  OrderableSectionKey,
  ResumeCustomization,
  ResumeData,
  ResumeDocument,
  ResumeVersionSnapshot,
  SectionKey,
  TemplateId,
} from '../types/resume';

function generateId(prefix = 'res'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

const FALLBACK_EMPTY_DOC: ResumeDocument = {
  id: '__empty__',
  name: 'Resume',
  domain: 'general',
  mode: 'resume',
  data: createEmptyResumeData(),
  customization: createDefaultCustomization('general'),
  version: 1,
  deletedAt: null,
  createdAt: '',
  updatedAt: '',
};

export type AppView = 'landing' | 'builder';

interface ResumeStoreState {
  // Navigation & UI state
  view: AppView;
  darkMode: boolean;
  activeStep: SectionKey;
  lastSavedAt: string | null;
  highlightMatchedKeywords: boolean;
  atsPageCount: number;
  exampleResumeIds: string[];
  aiEnabled: boolean;
  aiConsentGiven: boolean;

  // Multi-resume collection
  resumes: ResumeDocument[];
  activeResumeId: string;
  lastOpenedResumeId: string | null;
  isHydratingAccount: boolean;
  hasHydratedAccount: boolean;
  requestedResumeId: string | null;
  routeNotFoundId: string | null;
  versionHistory: Record<string, ResumeVersionSnapshot[]>;
  lastDeletedToast: { id: string; name: string } | null;

  // Actions: UI
  setView: (view: AppView) => void;
  setHydratingAccount: (loading: boolean) => void;
  setHasHydratedAccount: (done: boolean) => void;
  setRequestedResumeId: (id: string | null) => void;
  setRouteNotFoundId: (id: string | null) => void;
  setLastOpenedResumeId: (id: string | null) => void;
  toggleDarkMode: () => void;
  setActiveStep: (step: SectionKey) => void;
  toggleHighlightKeywords: () => void;
  setAtsPageCount: (pages: number) => void;
  setAiEnabled: (enabled: boolean) => void;
  grantAiConsent: () => void;
  dismissDeletedToast: () => void;

  // Actions: Multi-resume management
  selectResume: (id: string) => void;
  createResume: (options?: {
    name?: string;
    domain?: DomainId;
    useSampleData?: boolean;
    templateId?: TemplateId;
  }) => string;
  duplicateResume: (id: string) => string;
  renameResume: (id: string, newName: string) => void;
  deleteResume: (id: string) => void;
  restoreDeletedResume: (id: string) => void;
  permanentlyDeleteResume: (id: string) => void;
  restoreResumeVersion: (resumeId: string, snapshot: ResumeVersionSnapshot) => void;
  addVersionSnapshot: (resumeId: string, snapshot: ResumeVersionSnapshot) => void;
  importResume: (doc: Omit<ResumeDocument, 'id' | 'createdAt' | 'updatedAt'>) => string;
  replaceAllResumes: (resumes: ResumeDocument[], preferredId?: string | null) => void;
  mergeCloudResumes: (cloudResumes: ResumeDocument[]) => void;
  resetForLogout: () => void;

  // Actions: Active resume data & config
  setDomainPreset: (domain: DomainId, applyLayoutAndTemplate?: boolean) => void;
  applyProfessionPack: (packId: string, useExample: boolean, templateId?: TemplateId) => void;
  clearExampleContent: () => void;
  deleteAllUserData: () => void;
  setDocumentMode: (mode: DocumentMode) => void;
  loadExampleForDomain: (domain?: DomainId) => void;
  clearActiveResumeData: () => void;
  updateSectionData: <K extends keyof ResumeData>(section: K, value: ResumeData[K]) => void;
  updateFullData: (data: ResumeData) => void;
  updateCustomization: (patch: Partial<ResumeCustomization>) => void;
  setTemplateId: (templateId: TemplateId) => void;
  reorderSections: (newOrder: OrderableSectionKey[]) => void;
  toggleSectionVisibility: (section: OrderableSectionKey) => void;
  setJobDescription: (jobDescription: string) => void;
  applyAtsSafeMode: () => void;
}

if (typeof window !== 'undefined') {
  try {
    if (!window.localStorage.getItem('craftcv:resumes')) {
      const legacy = window.localStorage.getItem('foliocv-storage-v1');
      if (legacy) {
        window.localStorage.setItem('craftcv:resumes', legacy);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}

export const useResumeStore = create<ResumeStoreState>()(
  persist(
    (set, get) => ({
      view: 'landing',
      darkMode: false,
      activeStep: 'personalInfo',
      lastSavedAt: null,
      highlightMatchedKeywords: false,
      atsPageCount: 1,
      exampleResumeIds: [],
      aiEnabled: true,
      aiConsentGiven: false,
      resumes: [],
      activeResumeId: '',
      lastOpenedResumeId: null,
      isHydratingAccount: false,
      hasHydratedAccount: false,
      requestedResumeId: null,
      routeNotFoundId: null,
      versionHistory: {},
      lastDeletedToast: null,

      setView: (view) => set({ view }),

      setHydratingAccount: (isHydratingAccount) => set({ isHydratingAccount }),

      setHasHydratedAccount: (hasHydratedAccount) => set({ hasHydratedAccount }),

      setRequestedResumeId: (requestedResumeId) => set({ requestedResumeId }),

      setRouteNotFoundId: (routeNotFoundId) => set({ routeNotFoundId }),

      setLastOpenedResumeId: (lastOpenedResumeId) => set({ lastOpenedResumeId }),

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      setActiveStep: (activeStep) => set({ activeStep }),

      toggleHighlightKeywords: () =>
        set((state) => ({ highlightMatchedKeywords: !state.highlightMatchedKeywords })),

      setAtsPageCount: (atsPageCount) => set({ atsPageCount }),

      setAiEnabled: (aiEnabled) => set({ aiEnabled }),

      grantAiConsent: () => set({ aiConsentGiven: true, aiEnabled: true }),

      dismissDeletedToast: () => set({ lastDeletedToast: null }),

      selectResume: (id) =>
        set((state) => {
          const exists = state.resumes.some((r) => r.id === id && !r.deletedAt);
          return exists
            ? {
              activeResumeId: id,
              lastOpenedResumeId: id,
              routeNotFoundId: null,
              requestedResumeId: null,
              activeStep: 'personalInfo',
            }
            : state;
        }),

      createResume: (options) => {
        const domain = options?.domain ?? 'general';
        const preset = getDomainPreset(domain);
        const now = new Date().toISOString();
        const newId = generateId('doc');
        const customization = createDefaultCustomization(domain);
        if (options?.templateId) {
          customization.templateId = options.templateId;
        }
        const newDoc: ResumeDocument = {
          id: newId,
          name: options?.name ?? `${preset.shortName} Resume`,
          domain,
          mode: preset.recommendedMode,
          data: options?.useSampleData ? getSampleResumeData(domain) : createEmptyResumeData(),
          customization,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          resumes: [newDoc, ...state.resumes],
          activeResumeId: newId,
          lastOpenedResumeId: newId,
          routeNotFoundId: null,
          requestedResumeId: null,
          activeStep: 'personalInfo',
          lastSavedAt: now,
        }));
        return newId;
      },

      duplicateResume: (id) => {
        const source = get().resumes.find((r) => r.id === id);
        if (!source) return id;
        const now = new Date().toISOString();
        const copyId = generateId('doc');
        const copy: ResumeDocument = {
          ...JSON.parse(JSON.stringify(source)),
          id: copyId,
          name: `${source.name} (Copy)`,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          resumes: [copy, ...state.resumes],
          activeResumeId: copyId,
          lastOpenedResumeId: copyId,
          routeNotFoundId: null,
          lastSavedAt: now,
        }));
        return copyId;
      },

      renameResume: (id, newName) => {
        const trimmed = newName.trim();
        if (!trimmed) return;
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === id ? { ...r, name: trimmed, updatedAt: now } : r
          ),
          lastSavedAt: now,
        }));
      },

      deleteResume: (id) => {
        const now = new Date().toISOString();
        set((state) => {
          const target = state.resumes.find((r) => r.id === id);
          if (!target) return state;

          const updatedResumes = state.resumes.map((r) =>
            r.id === id
              ? { ...r, deletedAt: now, updatedAt: now, version: (r.version ?? 1) + 1 }
              : r
          );
          const activeRemaining = updatedResumes.filter((r) => !r.deletedAt);

          if (activeRemaining.length === 0) {
            return {
              resumes: updatedResumes,
              activeResumeId: '',
              lastOpenedResumeId: null,
              activeStep: 'personalInfo',
              lastDeletedToast: { id, name: target.name },
              lastSavedAt: now,
            };
          }

          const fallback = pickInitialActiveResume(activeRemaining);
          const nextActive =
            state.activeResumeId === id ? (fallback?.id ?? '') : state.activeResumeId;
          return {
            resumes: updatedResumes,
            activeResumeId: nextActive,
            lastOpenedResumeId: nextActive || null,
            lastDeletedToast: { id, name: target.name },
            lastSavedAt: now,
          };
        });
      },

      restoreDeletedResume: (id) => {
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === id
              ? { ...r, deletedAt: null, updatedAt: now, version: (r.version ?? 1) + 1 }
              : r
          ),
          activeResumeId: id,
          lastOpenedResumeId: id,
          routeNotFoundId: null,
          lastDeletedToast: null,
          lastSavedAt: now,
        }));
      },

      permanentlyDeleteResume: (id) => {
        set((state) => {
          const nextHistory = { ...state.versionHistory };
          delete nextHistory[id];
          const remaining = state.resumes.filter((r) => r.id !== id);
          const activeRemaining = remaining.filter((r) => !r.deletedAt);
          if (activeRemaining.length === 0) {
            return {
              resumes: remaining,
              activeResumeId: '',
              lastOpenedResumeId: null,
              versionHistory: nextHistory,
              lastDeletedToast: null,
            };
          }
          const fallback = pickInitialActiveResume(activeRemaining);
          const nextActive =
            state.activeResumeId === id ? (fallback?.id ?? '') : state.activeResumeId;
          return {
            resumes: remaining,
            activeResumeId: nextActive,
            lastOpenedResumeId: nextActive || null,
            versionHistory: nextHistory,
            lastDeletedToast: null,
          };
        });
      },

      restoreResumeVersion: (resumeId, snapshot) => {
        const now = new Date().toISOString();
        set((state) => {
          const current = state.resumes.find((r) => r.id === resumeId);
          const existingSnaps = state.versionHistory[resumeId] ?? [];
          const nextSnaps = current
            ? appendVersionSnapshot(existingSnaps, current)
            : existingSnaps;

          return {
            resumes: state.resumes.map((r) =>
              r.id === resumeId
                ? {
                  ...r,
                  name: snapshot.name,
                  domain: snapshot.domain,
                  mode: snapshot.mode,
                  data: snapshot.data,
                  customization: snapshot.customization,
                  version: (r.version ?? 1) + 1,
                  updatedAt: now,
                }
                : r
            ),
            versionHistory: {
              ...state.versionHistory,
              [resumeId]: nextSnaps,
            },
            lastSavedAt: now,
          };
        });
      },

      addVersionSnapshot: (resumeId, snapshot) => {
        set((state) => {
          const existing = state.versionHistory[resumeId] ?? [];
          const filtered = existing.filter((s) => s.id !== snapshot.id);
          return {
            versionHistory: {
              ...state.versionHistory,
              [resumeId]: [snapshot, ...filtered].slice(0, 30),
            },
          };
        });
      },

      importResume: (imported) => {
        const now = new Date().toISOString();
        const newId = generateId('doc');
        const newDoc: ResumeDocument = {
          ...imported,
          id: newId,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({
          resumes: [newDoc, ...state.resumes],
          activeResumeId: newId,
          lastOpenedResumeId: newId,
          routeNotFoundId: null,
          activeStep: 'personalInfo',
          lastSavedAt: now,
        }));
        return newId;
      },

      replaceAllResumes: (incomingResumes, preferredId) => {
        const sanitized = incomingResumes
          .filter((r): r is ResumeDocument => Boolean(r && typeof r.id === 'string'))
          .map((r) => sanitizeResumeDocument(r));
        set((state) => {
          const requestedId = state.requestedResumeId;
          const chosen = pickInitialActiveResume(sanitized, [
            requestedId,
            preferredId,
            state.lastOpenedResumeId,
          ]);
          const notFound =
            requestedId && !sanitized.some((r) => r.id === requestedId && !r.deletedAt)
              ? requestedId
              : null;
          return {
            resumes: sanitized,
            activeResumeId: chosen?.id ?? '',
            lastOpenedResumeId: chosen?.id ?? null,
            routeNotFoundId: notFound,
            lastSavedAt: new Date().toISOString(),
          };
        });
      },

      mergeCloudResumes: (cloudResumes) => {
        if (cloudResumes.length === 0) return;
        set((state) => {
          const byId = new Map<string, ResumeDocument>();
          for (const localDoc of state.resumes) {
            byId.set(localDoc.id, localDoc);
          }
          for (const cloudDoc of cloudResumes) {
            const localDoc = byId.get(cloudDoc.id);
            if (!localDoc) {
              byId.set(cloudDoc.id, cloudDoc);
            } else {
              const localTime = Date.parse(localDoc.updatedAt || '') || 0;
              const cloudTime = Date.parse(cloudDoc.updatedAt || '') || 0;
              if (cloudTime >= localTime) {
                byId.set(cloudDoc.id, cloudDoc);
              }
            }
          }
          const merged = Array.from(byId.values()).sort(
            (a, b) => (Date.parse(b.updatedAt || '') || 0) - (Date.parse(a.updatedAt || '') || 0)
          );
          const chosen = pickInitialActiveResume(merged, [
            state.requestedResumeId,
            state.lastOpenedResumeId,
            state.activeResumeId,
          ]);
          return {
            resumes: merged,
            activeResumeId: chosen?.id ?? '',
            lastOpenedResumeId: chosen?.id ?? null,
            lastSavedAt: new Date().toISOString(),
          };
        });
      },

      resetForLogout: () => {
        set({
          view: 'landing',
          resumes: [],
          activeResumeId: '',
          lastOpenedResumeId: null,
          isHydratingAccount: false,
          hasHydratedAccount: false,
          requestedResumeId: null,
          routeNotFoundId: null,
          activeStep: 'personalInfo',
          lastSavedAt: null,
        });
      },

      setDomainPreset: (domain, applyLayoutAndTemplate = true) => {
        const preset = getDomainPreset(domain);
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) => {
            if (r.id !== state.activeResumeId) return r;
            if (!applyLayoutAndTemplate) {
              return { ...r, domain, updatedAt: now };
            }
            const visibleSet = new Set(preset.visibleSections);
            const hiddenSections = DEFAULT_SECTION_ORDER.filter(
              (s) => !visibleSet.has(s)
            ) as OrderableSectionKey[];
            return {
              ...r,
              domain,
              mode: preset.recommendedMode,
              customization: {
                ...r.customization,
                templateId: preset.suggestedTemplate,
                accentColor: preset.suggestedAccent,
                sectionOrder: [...preset.sectionOrder],
                hiddenSections,
              },
              updatedAt: now,
            };
          }),
          lastSavedAt: now,
        }));
      },

      applyProfessionPack: (packId, useExample, templateOverride) => {
        const pack = getProfessionPack(packId);
        const now = new Date().toISOString();
        const visibleSet = new Set(pack.visibleSections);
        const hiddenSections = DEFAULT_SECTION_ORDER.filter(
          (s) => !visibleSet.has(s)
        ) as OrderableSectionKey[];
        const activeId = get().activeResumeId;

        set((state) => ({
          resumes: state.resumes.map((r) => {
            if (r.id !== activeId) return r;
            return {
              ...r,
              domain: pack.domainId,
              mode: pack.recommendedMode,
              data: useExample ? buildResumeDataFromPack(pack) : createEmptyResumeData(),
              customization: {
                ...r.customization,
                templateId: templateOverride ?? pack.recommendedTemplate,
                accentColor: pack.accentColor,
                sectionOrder: [...pack.sectionOrder],
                hiddenSections,
              },
              updatedAt: now,
            };
          }),
          exampleResumeIds: useExample
            ? Array.from(new Set([...state.exampleResumeIds, activeId]))
            : state.exampleResumeIds.filter((id) => id !== activeId),
          activeStep: 'personalInfo',
          lastSavedAt: now,
        }));
      },

      clearExampleContent: () => {
        const activeId = get().activeResumeId;
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === activeId
              ? { ...r, data: createEmptyResumeData(), updatedAt: now }
              : r
          ),
          exampleResumeIds: state.exampleResumeIds.filter((id) => id !== activeId),
          activeStep: 'personalInfo',
          lastSavedAt: now,
        }));
      },

      deleteAllUserData: () => {
        if (typeof window !== 'undefined') {
          try {
            window.localStorage.removeItem('craftcv:resumes');
            window.localStorage.removeItem('craftcv:suggest-usage');
            window.localStorage.removeItem('foliocv-storage-v1');
            window.localStorage.removeItem('foliocv_ats_history_v1');
          } catch {
            // Ignore storage errors
          }
        }
        set({
          resumes: [],
          activeResumeId: '',
          lastOpenedResumeId: null,
          activeStep: 'personalInfo',
          exampleResumeIds: [],
          lastSavedAt: null,
        });
      },

      setDocumentMode: (mode) => {
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === state.activeResumeId ? { ...r, mode, updatedAt: now } : r
          ),
          lastSavedAt: now,
        }));
      },

      loadExampleForDomain: (domainOverride) => {
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) => {
            if (r.id !== state.activeResumeId) return r;
            const targetDomain = domainOverride ?? r.domain;
            const preset = getDomainPreset(targetDomain);
            const visibleSet = new Set(preset.visibleSections);
            const hiddenSections = DEFAULT_SECTION_ORDER.filter(
              (s) => !visibleSet.has(s)
            ) as OrderableSectionKey[];
            return {
              ...r,
              domain: targetDomain,
              mode: preset.recommendedMode,
              data: getSampleResumeData(targetDomain),
              customization: {
                ...r.customization,
                templateId: preset.suggestedTemplate,
                accentColor: preset.suggestedAccent,
                sectionOrder: [...preset.sectionOrder],
                hiddenSections,
              },
              updatedAt: now,
            };
          }),
          lastSavedAt: now,
        }));
      },

      clearActiveResumeData: () => {
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === state.activeResumeId
              ? { ...r, data: createEmptyResumeData(), updatedAt: now }
              : r
          ),
          activeStep: 'personalInfo',
          lastSavedAt: now,
        }));
      },

      updateSectionData: (section, value) => {
        const now = new Date().toISOString();
        set((state) => {
          const target = state.resumes.find((r) => r.id === state.activeResumeId);
          const nextVersion = (target?.version ?? 1) + 1;
          const nextResumes = state.resumes.map((r) =>
            r.id === state.activeResumeId
              ? {
                ...r,
                data: {
                  ...r.data,
                  [section]: value,
                },
                version: nextVersion,
                updatedAt: now,
              }
              : r
          );
          const updated = nextResumes.find((r) => r.id === state.activeResumeId);
          const nextHistory =
            updated && (nextVersion % 3 === 0 || nextVersion <= 2)
              ? {
                ...state.versionHistory,
                [updated.id]: appendVersionSnapshot(
                  state.versionHistory[updated.id] ?? [],
                  updated
                ),
              }
              : state.versionHistory;

          return {
            resumes: nextResumes,
            versionHistory: nextHistory,
            exampleResumeIds: state.exampleResumeIds.filter(
              (id) => id !== state.activeResumeId
            ),
            lastSavedAt: now,
          };
        });
      },

      updateFullData: (data) => {
        const now = new Date().toISOString();
        set((state) => {
          const target = state.resumes.find((r) => r.id === state.activeResumeId);
          const nextVersion = (target?.version ?? 1) + 1;
          const nextResumes = state.resumes.map((r) =>
            r.id === state.activeResumeId
              ? { ...r, data, version: nextVersion, updatedAt: now }
              : r
          );
          const updated = nextResumes.find((r) => r.id === state.activeResumeId);
          const nextHistory = updated
            ? {
              ...state.versionHistory,
              [updated.id]: appendVersionSnapshot(
                state.versionHistory[updated.id] ?? [],
                updated
              ),
            }
            : state.versionHistory;

          return {
            resumes: nextResumes,
            versionHistory: nextHistory,
            exampleResumeIds: state.exampleResumeIds.filter(
              (id) => id !== state.activeResumeId
            ),
            lastSavedAt: now,
          };
        });
      },

      updateCustomization: (patch) => {
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === state.activeResumeId
              ? {
                ...r,
                customization: { ...r.customization, ...patch },
                updatedAt: now,
              }
              : r
          ),
          lastSavedAt: now,
        }));
      },

      setTemplateId: (templateId) => {
        get().updateCustomization({ templateId });
      },

      reorderSections: (newOrder) => {
        get().updateCustomization({ sectionOrder: newOrder });
      },

      toggleSectionVisibility: (section) => {
        const active = get().resumes.find((r) => r.id === get().activeResumeId);
        if (!active) return;
        const hidden = active.customization.hiddenSections;
        const nextHidden = hidden.includes(section)
          ? hidden.filter((s) => s !== section)
          : [...hidden, section];
        get().updateCustomization({ hiddenSections: nextHidden });
      },

      setJobDescription: (jobDescription) => {
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === state.activeResumeId
              ? { ...r, jobDescription, updatedAt: now }
              : r
          ),
          lastSavedAt: now,
        }));
      },

      applyAtsSafeMode: () => {
        const active = get().resumes.find((r) => r.id === get().activeResumeId);
        if (!active) return;
        const coreSections = new Set<OrderableSectionKey>([
          'summary',
          'experience',
          'education',
          'skills',
        ]);
        const nextHidden = active.customization.hiddenSections.filter(
          (s) => !coreSections.has(s)
        );
        get().updateCustomization({
          templateId: 'ats-plain',
          fontPairing: 'inter-inter',
          dateFormat: 'MM/YYYY',
          showPhoto: false,
          hiddenSections: nextHidden,
        });
      },
    }),
    {
      name: 'craftcv:resumes',
      partialize: (state) => ({
        view: state.view,
        activeStep: state.activeStep,
        darkMode: state.darkMode,
        resumes: state.resumes,
        activeResumeId: state.activeResumeId,
        lastOpenedResumeId: state.lastOpenedResumeId,
        versionHistory: state.versionHistory,
        lastSavedAt: state.lastSavedAt,
        exampleResumeIds: state.exampleResumeIds,
        aiEnabled: state.aiEnabled,
        aiConsentGiven: state.aiConsentGiven,
      }),
      merge: (persisted, current) => {
        const p = (persisted as Partial<ResumeStoreState>) || {};
        const rawResumes = Array.isArray(p.resumes) ? p.resumes : [];
        const sanitizedResumes: ResumeDocument[] = rawResumes
          .filter((r): r is ResumeDocument => Boolean(r && typeof r.id === 'string'))
          .map((r) => sanitizeResumeDocument(r));

        const activeList = sanitizedResumes.filter((r) => !r.deletedAt);
        const validActiveId =
          p.activeResumeId && activeList.some((r) => r.id === p.activeResumeId)
            ? p.activeResumeId
            : activeList[0]?.id ?? '';

        return {
          ...current,
          ...p,
          resumes: sanitizedResumes,
          activeResumeId: validActiveId,
          lastOpenedResumeId: p.lastOpenedResumeId ?? (validActiveId || null),
          isHydratingAccount: false,
          hasHydratedAccount: false,
        };
      },
    }
  )
);

export function useMaybeActiveResume(): ResumeDocument | null {
  const resumes = useResumeStore((s) => s.resumes);
  const activeId = useResumeStore((s) => s.activeResumeId);
  const activeList = resumes.filter((r) => !r.deletedAt);
  if (activeList.length === 0) return null;
  return activeList.find((r) => r.id === activeId) ?? activeList[0] ?? null;
  return useResumeStore((s) => {
    const activeList = s.resumes.filter((r) => !r.deletedAt);
    if (activeList.length === 0) return null;
    return activeList.find((r) => r.id === s.activeResumeId) ?? activeList[0] ?? null;
  });
}

export function useActiveResume(): ResumeDocument {
  return useMaybeActiveResume() ?? FALLBACK_EMPTY_DOC;
}
