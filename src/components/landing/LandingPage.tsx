import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Download,
  FileText,
  GraduationCap,
  Landmark,
  Layers,
  LogIn,
  Moon,
  Palette,
  Scale,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Sun,
  TrendingUp,
  User,
  Wrench,
} from 'lucide-react';
import { DOMAIN_PRESETS } from '../../data/domains';
import { createDefaultCustomization, getSampleResumeData } from '../../data/sampleResumes';
import { useAuthStore } from '../../store/useAuthStore';
import { useResumeStore } from '../../store/useResumeStore';
import type { DomainId, TemplateId } from '../../types/resume';
import { TEMPLATE_REGISTRY } from '../templates/registry';
import { TemplateRenderer } from '../templates/TemplateRenderer';

const DOMAIN_ICONS: Record<string, typeof Briefcase> = {
  Briefcase,
  Stethoscope,
  GraduationCap,
  TrendingUp,
  Scale,
  Palette,
  Wrench,
  Sparkles,
  Cpu,
  Landmark,
  Compass,
};

const FAQ_ITEMS = [
  {
    q: 'Is FolioCV only for technology or software jobs?',
    a: 'Not at all. FolioCV includes tailored presets, action verbs, and sample resumes for healthcare, teaching and academia, business, law, creative arts, skilled trades, students/freshers, government service, and independent consultants.',
  },
  {
    q: 'Are exported PDFs ATS-friendly with real selectable text?',
    a: 'Yes. Unlike image-based PDF generators that flatten your text into a picture, FolioCV generates crisp, selectable vector PDFs directly from semantic HTML so applicant tracking systems and hiring managers can read every word.',
  },
  {
    q: 'What is the difference between 1-Page Resume Mode and Multi-Page CV Mode?',
    a: '1-Page Resume Mode alerts you when your content spills onto a second page so you can keep industry resumes tight and scannable. Multi-Page CV Mode is designed for academic, medical, legal, and public-service CVs with extensive publications, licenses, and grants.',
  },
  {
    q: 'Do I need to create an account or log in?',
    a: 'No login is required. Everything you write is autosaved locally in your browser storage, and you can export or import portable JSON backups anytime.',
  },
];

export function LandingPage() {
  const darkMode = useResumeStore((s) => s.darkMode);
  const toggleDarkMode = useResumeStore((s) => s.toggleDarkMode);
  const setView = useResumeStore((s) => s.setView);
  const createResume = useResumeStore((s) => s.createResume);
  const resumes = useResumeStore((s) => s.resumes);
  const authUser = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const logout = useAuthStore((s) => s.logout);

  const [carouselIndex, setCarouselIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const startWithDomain = (domain: DomainId) => {
    createResume({
      domain,
      useSampleData: true,
    });
    setView('builder');
  };

  const startWithTemplate = (templateId: TemplateId, templateName: string) => {
    const proceed = () => {
      createResume({
        domain: 'general',
        templateId,
        useSampleData: true,
      });
      setView('builder');
    };

    if (!authUser) {
      openAuthModal({
        message: `Please log in first to use the ${templateName} template.`,
        onAfterAuth: proceed,
      });
      return;
    }

    proceed();
  };

  const activeTemplate = TEMPLATE_REGISTRY[carouselIndex];
  const heroSampleData = getSampleResumeData('business');
  const heroCustomization = {
    ...createDefaultCustomization('business'),
    templateId: activeTemplate.id,
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-slate-950 dark:text-slate-100">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-teal-500 text-white shadow-sm">
              <FileText className="h-5 w-5" />
            </span>
            <span className="font-display text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              FolioCV
            </span>
          </div>

          <nav className="hidden items-center gap-7 text-sm font-medium text-slate-600 dark:text-slate-300 md:flex">
            <a href="#templates" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Templates
            </a>
            <a href="#professions" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Professions
            </a>
            <a href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              Features
            </a>
            <a href="#faq" className="hover:text-indigo-600 dark:hover:text-indigo-400">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={logout}
                title={`Signed in as ${authUser.email} (click to sign out)`}
                className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 sm:inline-flex"
              >
                <User className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
                {authUser.name.split(' ')[0]}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openAuthModal()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <LogIn className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
                Sign In
              </button>
            )}

            <button
              type="button"
              onClick={() => setView('builder')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm ui-transition hover:bg-indigo-700"
            >
              {resumes.length > 0 ? 'Open Builder' : 'Start Building'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-slate-200/70 bg-gradient-to-b from-white via-[#F8FAFC] to-indigo-50/40 py-14 dark:border-slate-800 dark:from-slate-950 dark:via-slate-950 dark:to-indigo-950/20 sm:py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3.5 py-1 text-xs font-semibold text-indigo-700 dark:border-indigo-900 dark:bg-indigo-950/50 dark:text-indigo-300">
              <Sparkles className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
              Built for every profession — zero sign-up required
            </div>

            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-slate-900 dark:text-white sm:text-5xl">
              Build a resume that gets you noticed, in any profession
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
              Whether you are a registered nurse, classroom educator, licensed electrician, corporate counsel, recent graduate, or creative director — craft a tailored resume or multi-page CV with live paginated preview and ATS-friendly PDF export.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => setView('builder')}
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-indigo-600/20 ui-transition hover:bg-indigo-700"
              >
                Create Your Resume Free
                <ArrowRight className="h-4 w-4" />
              </button>
              <a
                href="#templates"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-2xs ui-transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Explore 8 Templates
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                Selectable-text PDF
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                11 Career Presets
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                Private Local Autosave
              </span>
            </div>
          </div>

          {/* Interactive Mini-Preview Hero Card */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-800 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                  <span className="h-2.5 w-2.5 rounded-full bg-teal-400" />
                  <span className="ml-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    Live Preview · {activeTemplate.name}
                  </span>
                </div>
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 dark:bg-teal-950/60 dark:text-teal-300">
                  ATS Ready
                </span>
              </div>

              <div className="h-[380px] overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                <div
                  className="pointer-events-none origin-top-left bg-white"
                  style={{
                    width: '794px',
                    height: '1123px',
                    transform: 'scale(0.56)',
                  }}
                >
                  <TemplateRenderer
                    data={heroSampleData}
                    customization={heroCustomization}
                    mode="resume"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step How It Works Strip */}
      <section className="border-b border-slate-200/70 bg-white py-12 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Pick Your Field Preset',
                desc: 'Select Healthcare, Academia, Trades, Business, Law, Creative, Student, or General to pre-configure ideal sections and writing prompts.',
              },
              {
                step: '02',
                title: 'Fill the Guided Wizard',
                desc: 'Step through structured forms with live character counters, domain-specific action verbs, and a real-time completeness score.',
              },
              {
                step: '03',
                title: 'Customize & Export PDF',
                desc: 'Switch between 8 templates in one click, adjust fonts, colors, or section order, and export a crisp selectable-text PDF.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 font-display text-sm font-bold text-white">
                  {item.step}
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {item.title}
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Template Carousel */}
      <section id="templates" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                8 Pluggable Templates
              </p>
              <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
                Switch designs in one click — never retype
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCarouselIndex(
                    (i) => (i - 1 + TEMPLATE_REGISTRY.length) % TEMPLATE_REGISTRY.length
                  )
                }
                aria-label="Previous template"
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCarouselIndex((i) => (i + 1) % TEMPLATE_REGISTRY.length)
                }
                aria-label="Next template"
                className="rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATE_REGISTRY.map((tpl, idx) => {
              const isHighlighted = idx === carouselIndex;
              return (
                <div
                  key={tpl.id}
                  onMouseEnter={() => setCarouselIndex(idx)}
                  className={`flex flex-col overflow-hidden rounded-2xl border bg-white shadow-xs ui-transition dark:bg-slate-900 ${isHighlighted
                      ? 'border-indigo-500 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 dark:border-slate-800'
                    }`}
                >
                  <div className="h-60 overflow-hidden border-b border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800">
                    <div
                      className="pointer-events-none origin-top-left bg-white"
                      style={{
                        width: '794px',
                        height: '1123px',
                        transform: 'scale(0.35)',
                      }}
                    >
                      <TemplateRenderer
                        data={heroSampleData}
                        customization={{
                          ...createDefaultCustomization('business'),
                          templateId: tpl.id,
                        }}
                        mode="resume"
                      />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                        {tpl.name}
                      </h3>
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-semibold text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {tpl.badge}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                      {tpl.description}
                    </p>
                    <button
                      type="button"
                      onClick={() => startWithTemplate(tpl.id, tpl.name)}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 ui-transition hover:border-indigo-600 hover:bg-indigo-600 hover:text-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      Use {tpl.name}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Domain Showcase Grid */}
      <section
        id="professions"
        className="border-y border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400">
              Tailored Domain Presets
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
              Start with sections &amp; examples built for your career
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Click any profession below to launch the builder with a pre-loaded example, tailored section ordering, and relevant action verbs.
            </p>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {DOMAIN_PRESETS.filter((d) => d.id !== 'general').map((domain) => {
              const Icon = DOMAIN_ICONS[domain.iconName] ?? Briefcase;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => startWithDomain(domain.id)}
                  className="group flex flex-col items-start rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 text-left ui-transition hover:-translate-y-0.5 hover:border-indigo-400 hover:bg-white hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-600"
                >
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-xs"
                    style={{ backgroundColor: domain.suggestedAccent }}
                  >
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-3.5 font-display text-base font-semibold text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-400">
                    {domain.name}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    {domain.tagline}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    Load {domain.shortName} Preset
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section id="features" className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              Everything Included
            </p>
            <h2 className="mt-1 font-display text-3xl font-bold text-slate-900 dark:text-white">
              Designed for clarity, speed, and real hiring portals
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: Layers,
                title: '14 Guided Sections + Custom Sections',
                desc: 'From Licenses, Publications, and Volunteering to user-defined sections like Clinical Rotations or Exhibitions.',
              },
              {
                icon: SlidersHorizontal,
                title: 'Drag-and-Drop Reorder & Styling',
                desc: 'Reorder sections effortlessly, toggle visibility, pick 7 font pairings, tune margins, and choose A4 or US Letter.',
              },
              {
                icon: Download,
                title: 'Selectable-Text PDF & JSON Backup',
                desc: 'Export true text-based PDFs that pass ATS screening, plus portable JSON files to save or share your drafts.',
              },
              {
                icon: BookOpen,
                title: 'Resume vs. Academic CV Mode',
                desc: 'Get smart 1-page overflow alerts in Resume Mode, or expand seamlessly into a multi-page academic or medical CV.',
              },
              {
                icon: ShieldCheck,
                title: 'Resume Strength Checklist',
                desc: 'Real-time completeness meter checking contact clarity, quantified results, summary length, and credentials.',
              },
              {
                icon: Sparkles,
                title: 'Multiple Resumes & Local Autosave',
                desc: 'Create, duplicate, and tailor separate resumes for different roles—saved automatically in your browser with zero login.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                    {feat.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section
        id="faq"
        className="border-t border-slate-200/80 bg-white py-16 dark:border-slate-800 dark:bg-slate-900/40"
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-display text-3xl font-bold text-slate-900 dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-8 space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={idx}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''
                        }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-200/70 px-5 py-3.5 text-sm leading-relaxed text-slate-600 dark:border-slate-800 dark:text-slate-300">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-[#F8FAFC] py-10 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-teal-500 text-white">
              <FileText className="h-4 w-4" />
            </span>
            <span className="font-display text-sm font-bold text-slate-900 dark:text-white">
              FolioCV
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              — Resumes &amp; CVs for every profession.
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            100% browser-based · Privacy-first local storage · Selectable-text PDF output
          </p>
        </div>
      </footer>
    </div>
  );
}
