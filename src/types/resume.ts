export type DomainId =
  | 'general'
  | 'technology'
  | 'healthcare'
  | 'education'
  | 'business'
  | 'law'
  | 'creative'
  | 'trades'
  | 'student'
  | 'government'
  | 'freelance';

export type DocumentMode = 'resume' | 'cv';

export type TemplateId =
  | 'classic'
  | 'modern'
  | 'minimal'
  | 'executive'
  | 'creative'
  | 'academic'
  | 'fresher'
  | 'ats-plain';

export type SectionKey =
  | 'personalInfo'
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'certifications'
  | 'awards'
  | 'languages'
  | 'volunteering'
  | 'publications'
  | 'references'
  | 'hobbies'
  | 'customSections';

export type OrderableSectionKey = Exclude<SectionKey, 'personalInfo'>;

export type DateFormatOption = 'MMM YYYY' | 'MM/YYYY' | 'YYYY' | 'MMMM YYYY';
export type PageSizeOption = 'a4' | 'letter';
export type FontSizeOption = 'compact' | 'standard' | 'comfortable';
export type LineSpacingOption = 'tight' | 'normal' | 'relaxed';
export type MarginOption = 'narrow' | 'standard' | 'wide';

export type FontPairingId =
  | 'inter-inter'
  | 'poppins-lato'
  | 'playfair-sourcesans'
  | 'merriweather-sourcesans'
  | 'roboto-roboto'
  | 'lora-inter'
  | 'jakarta-inter';

export interface PersonalInfo {
  fullName: string;
  headline: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github?: string;
  photoDataUrl?: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  bullets: string[];
  link?: string;
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  location: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  gpaOrHonors: string;
  details: string;
}

export interface SkillGroup {
  id: string;
  category: string;
  items: string[];
}

export interface ProjectItem {
  id: string;
  title: string;
  roleOrContext: string;
  dateRange: string;
  link: string;
  description: string;
  highlights: string[];
}

export type CertificationKind = 'certificate' | 'license' | 'other';

export interface CertificationItem {
  id: string;
  kind?: CertificationKind;
  customKind?: string;
  name: string;
  issuer: string;
  issueDate: string;
  expiryDate: string;
  credentialId: string;
}

export interface AwardItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  description: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  proficiency: 'Native / Bilingual' | 'Fluent' | 'Professional Working' | 'Intermediate' | 'Elementary';
}

export interface VolunteeringItem {
  id: string;
  role: string;
  organization: string;
  dateRange: string;
  description: string;
}

export interface PublicationItem {
  id: string;
  title: string;
  authors: string;
  venue: string;
  year: string;
  linkOrDoi: string;
  summary: string;
}

export interface ReferenceItem {
  id: string;
  name: string;
  titleAndOrg: string;
  relationship: string;
  contact: string;
}

export interface CustomSectionEntry {
  id: string;
  title: string;
  subtitle: string;
  dateRange: string;
  description: string;
}

export interface CustomSection {
  id: string;
  sectionTitle: string;
  entries: CustomSectionEntry[];
}

export interface ResumeData {
  personalInfo: PersonalInfo;
  summary: string;
  experience: ExperienceItem[];
  education: EducationItem[];
  skills: SkillGroup[];
  projects: ProjectItem[];
  certifications: CertificationItem[];
  awards: AwardItem[];
  languages: LanguageItem[];
  volunteering: VolunteeringItem[];
  publications: PublicationItem[];
  references: ReferenceItem[];
  referencesOnRequest: boolean;
  hobbies: string[];
  customSections: CustomSection[];
}

export interface ResumeCustomization {
  templateId: TemplateId;
  accentColor: string;
  fontPairing: FontPairingId;
  fontSize: FontSizeOption;
  lineSpacing: LineSpacingOption;
  margins: MarginOption;
  dateFormat: DateFormatOption;
  pageSize: PageSizeOption;
  sectionOrder: OrderableSectionKey[];
  hiddenSections: OrderableSectionKey[];
  showPhoto: boolean;
  sectionHeadings?: Partial<Record<OrderableSectionKey, string>>;
}

export interface ResumeDocument {
  id: string;
  userId?: string;
  name: string;
  domain: DomainId;
  mode: DocumentMode;
  data: ResumeData;
  customization: ResumeCustomization;
  jobDescription?: string;
  version?: number;
  deletedAt?: string | null;
  updatedAt: string;
  createdAt: string;
}

export interface ResumeVersionSnapshot {
  id: string;
  resumeId: string;
  version: number;
  name: string;
  domain: DomainId;
  mode: DocumentMode;
  data: ResumeData;
  customization: ResumeCustomization;
  savedAt: string;
}
