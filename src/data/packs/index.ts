import { createEmptyResumeData } from '../sampleResumes';
import type {
  DocumentMode,
  DomainId,
  OrderableSectionKey,
  ResumeData,
  TemplateId,
} from '../../types/resume';

export interface ProfessionPack {
  id: string;
  domainId: DomainId;
  name: string;
  shortName: string;
  tagline: string;
  iconName: string;
  recommendedTemplate: TemplateId;
  recommendedTemplates: TemplateId[];
  recommendedMode: DocumentMode;
  accentColor: string;
  sectionOrder: OrderableSectionKey[];
  visibleSections: OrderableSectionKey[];
  sampleData: Partial<ResumeData>;
}

const rawModules = import.meta.glob('./*.json', { eager: true }) as Record<
  string,
  { default: ProfessionPack } | ProfessionPack
>;

const PACK_ORDER = [
  'technology',
  'healthcare',
  'education',
  'business',
  'marketing',
  'law',
  'creative',
  'engineering',
  'trades',
  'hospitality',
  'government',
  'student',
];

export const PROFESSION_PACKS: ProfessionPack[] = Object.values(rawModules)
  .map((mod) => ('default' in mod ? mod.default : mod))
  .sort((a, b) => {
    const ia = PACK_ORDER.indexOf(a.id);
    const ib = PACK_ORDER.indexOf(b.id);
    if (ia === -1 && ib === -1) return a.name.localeCompare(b.name);
    if (ia === -1) return 1;
    if (ib === -1) return -1;
    return ia - ib;
  });

export function getProfessionPack(id: string): ProfessionPack {
  return (
    PROFESSION_PACKS.find((p) => p.id === id) ??
    PROFESSION_PACKS.find((p) => p.domainId === id) ??
    PROFESSION_PACKS[0]
  );
}

export function buildResumeDataFromPack(pack: ProfessionPack): ResumeData {
  const empty = createEmptyResumeData();
  const sample = pack.sampleData ?? {};
  return {
    ...empty,
    ...sample,
    personalInfo: {
      ...empty.personalInfo,
      ...(sample.personalInfo ?? {}),
    },
  };
}
