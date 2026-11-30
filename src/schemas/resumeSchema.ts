import { z } from 'zod';
import { COPY } from '../content/copy';

export const personalInfoSchema = z.object({
  fullName: z.string().min(1, COPY.validation.nameRequired).max(120, COPY.validation.nameTooLong),
  headline: z.string().max(160, COPY.validation.headlineTooLong),
  email: z
    .string()
    .trim()
    .refine((val) => val === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: COPY.validation.emailInvalid,
    }),
  phone: z.string().max(40, COPY.validation.phoneTooLong),
  location: z.string().max(120, COPY.validation.locationTooLong),
  website: z
    .string()
    .trim()
    .refine(
      (val) => val === '' || /^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(val),
      { message: COPY.validation.websiteInvalid }
    ),
  linkedin: z.string().max(200, COPY.validation.linkTooLong),
  github: z.string().max(200, COPY.validation.linkTooLong).optional(),
  photoDataUrl: z.string().optional(),
});

export const experienceItemSchema = z.object({
  id: z.string(),
  role: z.string().min(1, 'Job title or role is required'),
  organization: z.string().min(1, 'Organization or employer is required'),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  isCurrent: z.boolean(),
  bullets: z.array(z.string()),
  link: z.string().optional(),
});

export const educationItemSchema = z.object({
  id: z.string(),
  degree: z.string().min(1, 'Degree, diploma, or qualification is required'),
  institution: z.string().min(1, 'School or institution name is required'),
  location: z.string(),
  startDate: z.string(),
  endDate: z.string(),
  isCurrent: z.boolean(),
  gpaOrHonors: z.string(),
  details: z.string(),
});

export const skillGroupSchema = z.object({
  id: z.string(),
  category: z.string().min(1, 'Category name is required'),
  items: z.array(z.string()),
});

export const projectItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Title is required'),
  roleOrContext: z.string(),
  dateRange: z.string(),
  link: z.string(),
  description: z.string(),
  highlights: z.array(z.string()),
});

export const certificationItemSchema = z.object({
  id: z.string(),
  kind: z.enum(['certificate', 'license', 'other']).optional(),
  customKind: z.string().optional(),
  name: z.string().min(1, 'Certification or license name is required'),
  issuer: z.string(),
  issueDate: z.string(),
  expiryDate: z.string(),
  credentialId: z.string(),
});

export const awardItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Award or achievement title is required'),
  issuer: z.string(),
  date: z.string(),
  description: z.string(),
});

export const languageItemSchema = z.object({
  id: z.string(),
  language: z.string().min(1, 'Language name is required'),
  proficiency: z.enum([
    'Native / Bilingual',
    'Fluent',
    'Professional Working',
    'Intermediate',
    'Elementary',
  ]),
});

export const volunteeringItemSchema = z.object({
  id: z.string(),
  role: z.string().min(1, 'Role is required'),
  organization: z.string().min(1, 'Organization is required'),
  dateRange: z.string(),
  description: z.string(),
});

export const publicationItemSchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Publication or research title is required'),
  authors: z.string(),
  venue: z.string(),
  year: z.string(),
  linkOrDoi: z.string(),
  summary: z.string(),
});

export const referenceItemSchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Reference name is required'),
  titleAndOrg: z.string(),
  relationship: z.string(),
  contact: z.string(),
});

export const customSectionEntrySchema = z.object({
  id: z.string(),
  title: z.string().min(1, 'Entry title is required'),
  subtitle: z.string(),
  dateRange: z.string(),
  description: z.string(),
});

export const customSectionSchema = z.object({
  id: z.string(),
  sectionTitle: z.string().min(1, 'Section title is required'),
  entries: z.array(customSectionEntrySchema),
});

export const resumeDataSchema = z.object({
  personalInfo: personalInfoSchema,
  summary: z.string().max(2500, 'Summary should stay under 2,500 characters'),
  experience: z.array(experienceItemSchema),
  education: z.array(educationItemSchema),
  skills: z.array(skillGroupSchema),
  projects: z.array(projectItemSchema),
  certifications: z.array(certificationItemSchema),
  awards: z.array(awardItemSchema),
  languages: z.array(languageItemSchema),
  volunteering: z.array(volunteeringItemSchema),
  publications: z.array(publicationItemSchema),
  references: z.array(referenceItemSchema),
  referencesOnRequest: z.boolean(),
  hobbies: z.array(z.string()),
  customSections: z.array(customSectionSchema),
});

const orderableSectionEnum = z.enum([
  'summary',
  'experience',
  'education',
  'skills',
  'projects',
  'certifications',
  'awards',
  'languages',
  'volunteering',
  'publications',
  'references',
  'hobbies',
  'customSections',
]);

export const resumeCustomizationSchema = z.object({
  templateId: z.enum([
    'classic',
    'modern',
    'minimal',
    'executive',
    'creative',
    'academic',
    'fresher',
    'ats-plain',
  ]),
  accentColor: z.string(),
  fontPairing: z.enum([
    'inter-inter',
    'poppins-lato',
    'playfair-sourcesans',
    'merriweather-sourcesans',
    'roboto-roboto',
    'lora-inter',
    'jakarta-inter',
  ]),
  fontSize: z.enum(['compact', 'standard', 'comfortable']),
  lineSpacing: z.enum(['tight', 'normal', 'relaxed']),
  margins: z.enum(['narrow', 'standard', 'wide']),
  dateFormat: z.enum(['MMM YYYY', 'MM/YYYY', 'YYYY', 'MMMM YYYY']),
  pageSize: z.enum(['a4', 'letter']),
  sectionOrder: z.array(orderableSectionEnum),
  hiddenSections: z.array(orderableSectionEnum),
  showPhoto: z.boolean(),
  sectionHeadings: z.record(z.string(), z.string()).optional(),
});

export const importedResumeDocumentSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(1),
  domain: z.enum([
    'general',
    'technology',
    'healthcare',
    'education',
    'business',
    'law',
    'creative',
    'trades',
    'student',
    'government',
    'freelance',
  ]),
  mode: z.enum(['resume', 'cv']),
  data: resumeDataSchema,
  customization: resumeCustomizationSchema,
  jobDescription: z.string().max(10000).optional(),
});
