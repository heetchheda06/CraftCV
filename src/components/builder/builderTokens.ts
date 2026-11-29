import type { SectionKey } from '../../types/resume';

export const BUILDER_TOKENS = {
  pageBg:
    'bg-[#FAFAFB] dark:bg-gradient-to-br dark:from-slate-950 dark:via-indigo-950/60 dark:to-slate-950',
  glassPanel:
    'border border-white/70 bg-white/70 backdrop-blur-xl shadow-[0_12px_36px_-14px_rgba(79,70,229,0.16)] dark:border-white/10 dark:bg-white/5 dark:shadow-[0_12px_36px_-14px_rgba(79,70,229,0.28)]',
  glassCard:
    'rounded-3xl border border-white/70 bg-white/75 shadow-[0_14px_38px_-16px_rgba(79,70,229,0.16)] dark:border-white/10 dark:bg-white/5 dark:shadow-[0_14px_38px_-16px_rgba(79,70,229,0.28)]',
  gradientPrimary:
    'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 text-white shadow-[0_10px_26px_-6px_rgba(99,102,241,0.55)]',
  gradientText:
    'bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-fuchsia-400',
  paperShadow:
    'shadow-[0_30px_60px_-20px_rgba(99,102,241,0.35)] dark:shadow-[0_30px_70px_-16px_rgba(99,102,241,0.45)]',
  focusRing: 'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60',
} as const;

export const SECTION_ICON_GRADIENTS: Record<SectionKey, { gradient: string; glow: string }> = {
  personalInfo: { gradient: 'from-indigo-500 to-violet-600', glow: 'bg-indigo-500' },
  summary: { gradient: 'from-violet-500 to-fuchsia-600', glow: 'bg-violet-500' },
  experience: { gradient: 'from-blue-500 to-indigo-600', glow: 'bg-blue-500' },
  education: { gradient: 'from-amber-400 to-orange-500', glow: 'bg-amber-500' },
  skills: { gradient: 'from-teal-400 to-emerald-500', glow: 'bg-teal-500' },
  projects: { gradient: 'from-cyan-400 to-sky-600', glow: 'bg-cyan-500' },
  certifications: { gradient: 'from-emerald-400 to-green-600', glow: 'bg-emerald-500' },
  languages: { gradient: 'from-pink-400 to-rose-500', glow: 'bg-pink-500' },
  awards: { gradient: 'from-amber-400 to-rose-500', glow: 'bg-amber-500' },
  publications: { gradient: 'from-slate-600 to-indigo-700', glow: 'bg-indigo-500' },
  volunteering: { gradient: 'from-rose-400 to-fuchsia-600', glow: 'bg-rose-500' },
  references: { gradient: 'from-sky-500 to-indigo-600', glow: 'bg-sky-500' },
  hobbies: { gradient: 'from-orange-400 to-pink-500', glow: 'bg-orange-500' },
  customSections: { gradient: 'from-indigo-500 to-fuchsia-600', glow: 'bg-fuchsia-500' },
};
