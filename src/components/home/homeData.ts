import {
  Briefcase,
  Compass,
  Cpu,
  GraduationCap,
  Palette,
  Scale,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Wrench,
  type LucideIcon,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import { DOMAIN_PRESETS } from '../../data/domains';
import { createDefaultCustomization, getSampleResumeData } from '../../data/sampleResumes';
import { TEMPLATE_REGISTRY } from '../templates/registry';

export const DOMAIN_ICONS: Record<string, LucideIcon> = {
  Briefcase,
  Stethoscope,
  GraduationCap,
  TrendingUp,
  Scale,
  Palette,
  Wrench,
  Sparkles,
  Cpu,
  Landmark: Compass,
  Compass,
};

export interface ProfessionTheme {
  tileGradient: string;
  tileGlow: string;
}

export const PROFESSION_THEMES: Record<string, ProfessionTheme> = {
  healthcare: {
    tileGradient: 'from-teal-400 to-emerald-500',
    tileGlow: 'bg-teal-500',
  },
  education: {
    tileGradient: 'from-amber-400 to-orange-500',
    tileGlow: 'bg-amber-500',
  },
  business: {
    tileGradient: 'from-emerald-400 to-green-600',
    tileGlow: 'bg-emerald-500',
  },
  law: {
    tileGradient: 'from-slate-600 to-indigo-700',
    tileGlow: 'bg-indigo-600',
  },
  creative: {
    tileGradient: 'from-pink-400 to-rose-500',
    tileGlow: 'bg-pink-500',
  },
  trades: {
    tileGradient: 'from-orange-400 to-red-500',
    tileGlow: 'bg-orange-500',
  },
  student: {
    tileGradient: 'from-violet-500 to-purple-600',
    tileGlow: 'bg-violet-500',
  },
  technology: {
    tileGradient: 'from-blue-500 to-indigo-600',
    tileGlow: 'bg-blue-500',
  },
  government: {
    tileGradient: 'from-cyan-400 to-sky-600',
    tileGlow: 'bg-cyan-500',
  },
  freelance: {
    tileGradient: 'from-rose-400 to-fuchsia-600',
    tileGlow: 'bg-fuchsia-500',
  },
};

export const DEFAULT_PROFESSION_THEME: ProfessionTheme = {
  tileGradient: 'from-indigo-500 to-violet-600',
  tileGlow: 'bg-indigo-500',
};

export const HOME_NAV_LINKS = [
  { id: 'templates', label: COPY.landing.nav.designs },
  { id: 'professions', label: COPY.landing.nav.fields },
  { id: 'features', label: COPY.landing.nav.features },
  { id: 'faq', label: COPY.landing.nav.faq },
] as const;

export const HOME_COPY = {
  brand: COPY.brand,
  nav: COPY.landing.nav,
  hero: COPY.landing.hero,
  importCard: {
    title: COPY.resumeImport.landingTitle,
    desc: COPY.resumeImport.landingDesc,
    uploadButton: COPY.resumeImport.landingButton,
    linkedinButton: COPY.linkedinImport.button,
  },
  steps: COPY.landing.steps,
  designs: COPY.landing.designs,
  fields: {
    titlePrefix: 'Tailored for your',
    titleAccent: 'career',
    subtitle: COPY.landing.fields.subtitle,
    cta: COPY.landing.fields.usePreset,
  },
  features: COPY.landing.features,
  faq: COPY.landing.faq,
  finalCta: {
    title: 'Ready to build your resume?',
    button: COPY.landing.hero.primaryCta,
  },
  footer: COPY.landing.footer,
  common: COPY.common,
  toolbar: COPY.toolbar,
} as const;

export const PROFESSION_LIST = DOMAIN_PRESETS.filter((d) => d.id !== 'general');
export const DESIGN_LIST = TEMPLATE_REGISTRY;

export function getHeroPreviewConfig() {
  const academic =
    TEMPLATE_REGISTRY.find((t) => t.id === 'academic') ?? TEMPLATE_REGISTRY[0];
  return {
    template: academic,
    data: getSampleResumeData('business'),
    customization: {
      ...createDefaultCustomization('business'),
      templateId: academic.id,
    },
  };
}
