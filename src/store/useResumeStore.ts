import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DEFAULT_SECTION_ORDER } from '../data/customizationOptions';
import { getDomainPreset } from '../data/domains';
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
  SectionKey,
  TemplateId,
} from '../types/resume';

function generateId(prefix = 'res'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`;
}

function createInitialDocument(): ResumeDocument {
  const now = new Date().toISOString();
  return {
    id: generateId('doc'),
    name: 'My Professional Resume',
    domain: 'general',
    mode: 'resume',
    data: getSampleResumeData('general'),
    customization: createDefaultCustomization('general'),
    createdAt: now,
    updatedAt: now,
  };
}

export type AppView = 'landing' | 'builder';

interface ResumeStoreState {
  // Navigation & UI state
  view: AppView;
  darkMode: boolean;
  activeStep: SectionKey;
  lastSavedAt: string | null;
  highlightMatchedKeywords: boolean;
  atsPageCount: number;

  // Multi-resume collection
  resumes: ResumeDocument[];
  activeResumeId: string;

  // Actions: UI
  setView: (view: AppView) => void;
  toggleDarkMode: () => void;
  setActiveStep: (step: SectionKey) => void;
  toggleHighlightKeywords: () => void;
  setAtsPageCount: (pages: number) => void;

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
  importResume: (doc: Omit<ResumeDocument, 'id' | 'createdAt' | 'updatedAt'>) => string;
  replaceAllResumes: (resumes: ResumeDocument[]) => void;
  mergeCloudResumes: (cloudResumes: ResumeDocument[]) => void;
  resetForLogout: () => void;

  // Actions: Active resume data & config
  setDomainPreset: (domain: DomainId, applyLayoutAndTemplate?: boolean) => void;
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

const initialDoc = createInitialDocument();

export const useResumeStore = create<ResumeStoreState>()(
  persist(
    (set, get) => ({
      view: 'landing',
      darkMode: false,
      activeStep: 'personalInfo',
      lastSavedAt: initialDoc.updatedAt,
      highlightMatchedKeywords: false,
      atsPageCount: 1,
      resumes: [initialDoc],
      activeResumeId: initialDoc.id,

      setView: (view) => set({ view }),

      toggleDarkMode: () => set((state) => ({ darkMode: !state.darkMode })),

      setActiveStep: (activeStep) => set({ activeStep }),

      toggleHighlightKeywords: () =>
        set((state) => ({ highlightMatchedKeywords: !state.highlightMatchedKeywords })),

      setAtsPageCount: (atsPageCount) => set({ atsPageCount }),

      selectResume: (id) =>
        set((state) => {
          const exists = state.resumes.some((r) => r.id === id);
          return exists ? { activeResumeId: id, activeStep: 'personalInfo' } : state;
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
        set((state) => {
          const remaining = state.resumes.filter((r) => r.id !== id);
          if (remaining.length === 0) {
            const fresh = createInitialDocument();
            return {
              resumes: [fresh],
              activeResumeId: fresh.id,
              activeStep: 'personalInfo',
              lastSavedAt: fresh.updatedAt,
            };
          }
          const nextActive =
            state.activeResumeId === id ? remaining[0].id : state.activeResumeId;
          return {
            resumes: remaining,
            activeResumeId: nextActive,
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
          activeStep: 'personalInfo',
          lastSavedAt: now,
        }));
        return newId;
      },

      replaceAllResumes: (incomingResumes) => {
        if (incomingResumes.length === 0) return;
        set((state) => {
          const keepActive = incomingResumes.some((r) => r.id === state.activeResumeId);
          return {
            resumes: incomingResumes,
            activeResumeId: keepActive ? state.activeResumeId : incomingResumes[0].id,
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
          const keepActive = merged.some((r) => r.id === state.activeResumeId);
          return {
            resumes: merged,
            activeResumeId: keepActive ? state.activeResumeId : merged[0].id,
            lastSavedAt: new Date().toISOString(),
          };
        });
      },

      resetForLogout: () => {
        const fresh = createInitialDocument();
        set({
          resumes: [fresh],
          activeResumeId: fresh.id,
          activeStep: 'personalInfo',
          lastSavedAt: fresh.updatedAt,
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
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === state.activeResumeId
              ? {
                  ...r,
                  data: {
                    ...r.data,
                    [section]: value,
                  },
                  updatedAt: now,
                }
              : r
          ),
          lastSavedAt: now,
        }));
      },

      updateFullData: (data) => {
        const now = new Date().toISOString();
        set((state) => ({
          resumes: state.resumes.map((r) =>
            r.id === state.activeResumeId ? { ...r, data, updatedAt: now } : r
          ),
          lastSavedAt: now,
        }));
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
        lastSavedAt: state.lastSavedAt,
      }),
    }
  )
);

export function useActiveResume(): ResumeDocument {
  const resumes = useResumeStore((s) => s.resumes);
  const activeId = useResumeStore((s) => s.activeResumeId);
  return resumes.find((r) => r.id === activeId) ?? resumes[0];
}
