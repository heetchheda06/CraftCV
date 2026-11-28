import type {
  DateFormatOption,
  FontPairingId,
  FontSizeOption,
  LineSpacingOption,
  MarginOption,
  OrderableSectionKey,
  PageSizeOption,
} from '../types/resume';

export interface PalettePreset {
  id: string;
  name: string;
  hex: string;
}

export const PALETTE_PRESETS: PalettePreset[] = [
  { id: 'indigo', name: 'Royal Indigo', hex: '#4F46E5' },
  { id: 'navy', name: 'Deep Navy', hex: '#1E3A8A' },
  { id: 'teal', name: 'Modern Teal', hex: '#0D9488' },
  { id: 'emerald', name: 'Clinical Emerald', hex: '#059669' },
  { id: 'slate', name: 'Charcoal Slate', hex: '#334155' },
  { id: 'burgundy', name: 'Academic Burgundy', hex: '#881337' },
  { id: 'amber', name: 'Warm Terracotta', hex: '#B45309' },
  { id: 'plum', name: 'Executive Plum', hex: '#6D28D9' },
];

export interface FontPairingOption {
  id: FontPairingId;
  label: string;
  description: string;
  headingFont: string;
  bodyFont: string;
}

export const FONT_PAIRINGS: FontPairingOption[] = [
  {
    id: 'inter-inter',
    label: 'Inter Clean',
    description: 'Crisp, neutral sans-serif for any profession',
    headingFont: "'Inter', sans-serif",
    bodyFont: "'Inter', sans-serif",
  },
  {
    id: 'poppins-lato',
    label: 'Poppins + Lato',
    description: 'Approachable modern headings with warm body text',
    headingFont: "'Poppins', sans-serif",
    bodyFont: "'Lato', sans-serif",
  },
  {
    id: 'playfair-sourcesans',
    label: 'Playfair Display + Source Sans 3',
    description: 'Editorial serif elegance paired with clean readability',
    headingFont: "'Playfair Display', Georgia, serif",
    bodyFont: "'Source Sans 3', sans-serif",
  },
  {
    id: 'merriweather-sourcesans',
    label: 'Merriweather + Source Sans 3',
    description: 'Classic academic and legal authority',
    headingFont: "'Merriweather', Georgia, serif",
    bodyFont: "'Source Sans 3', sans-serif",
  },
  {
    id: 'roboto-roboto',
    label: 'Roboto Classic',
    description: 'Structured, balanced geometric clarity',
    headingFont: "'Roboto', sans-serif",
    bodyFont: "'Roboto', sans-serif",
  },
  {
    id: 'lora-inter',
    label: 'Lora + Inter',
    description: 'Refined serif headers with crisp modern details',
    headingFont: "'Lora', Georgia, serif",
    bodyFont: "'Inter', sans-serif",
  },
  {
    id: 'jakarta-inter',
    label: 'Plus Jakarta Sans + Inter',
    description: 'Contemporary executive polish',
    headingFont: "'Plus Jakarta Sans', sans-serif",
    bodyFont: "'Inter', sans-serif",
  },
];

export const FONT_SIZE_SCALES: Record<
  FontSizeOption,
  { label: string; basePt: number; headingScale: number }
> = {
  compact: { label: 'Compact (9.5pt)', basePt: 9.5, headingScale: 0.94 },
  standard: { label: 'Standard (10.5pt)', basePt: 10.5, headingScale: 1 },
  comfortable: { label: 'Comfortable (11.5pt)', basePt: 11.5, headingScale: 1.06 },
};

export const LINE_SPACING_SCALES: Record<
  LineSpacingOption,
  { label: string; value: number }
> = {
  tight: { label: 'Compact', value: 1.28 },
  normal: { label: 'Balanced', value: 1.44 },
  relaxed: { label: 'Relaxed', value: 1.62 },
};

export const MARGIN_SCALES: Record<
  MarginOption,
  { label: string; paddingPx: number; printMm: number }
> = {
  narrow: { label: 'Narrow (0.5 in)', paddingPx: 36, printMm: 12.7 },
  standard: { label: 'Standard (0.7 in)', paddingPx: 48, printMm: 17.8 },
  wide: { label: 'Wide (0.9 in)', paddingPx: 60, printMm: 22.8 },
};

export const DATE_FORMAT_OPTIONS: { id: DateFormatOption; label: string; example: string }[] = [
  { id: 'MMM YYYY', label: 'Short Month + Year', example: 'Mar 2023' },
  { id: 'MM/YYYY', label: 'Numeric Month / Year', example: '03/2023' },
  { id: 'MMMM YYYY', label: 'Full Month + Year', example: 'March 2023' },
  { id: 'YYYY', label: 'Year Only', example: '2023' },
];

export const PAGE_DIMENSIONS: Record<
  PageSizeOption,
  { label: string; widthPx: number; heightPx: number; cssSize: string }
> = {
  // 96 DPI equivalents: A4 (210mm x 297mm), US Letter (8.5in x 11in)
  a4: { label: 'A4 (210 × 297 mm)', widthPx: 794, heightPx: 1123, cssSize: '210mm 297mm' },
  letter: { label: 'US Letter (8.5 × 11 in)', widthPx: 816, heightPx: 1056, cssSize: '8.5in 11in' },
};

export const SECTION_LABELS: Record<OrderableSectionKey, string> = {
  summary: 'Summary / Objective',
  experience: 'Work Experience',
  education: 'Education',
  skills: 'Skills',
  projects: 'Projects & Portfolios',
  certifications: 'Certifications & Licenses',
  awards: 'Achievements & Awards',
  languages: 'Languages',
  volunteering: 'Volunteering & Community',
  publications: 'Publications & Research',
  references: 'References',
  hobbies: 'Interests & Hobbies',
  customSections: 'Custom Sections',
};

export const DEFAULT_SECTION_ORDER: OrderableSectionKey[] = [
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
];
