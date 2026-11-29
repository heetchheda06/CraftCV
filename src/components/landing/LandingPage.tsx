import { useEffect, useRef, useState } from 'react';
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
import { Badge, Button } from '../ui';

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
    q: 'Is CraftCV built for non-tech careers too?',
    a: 'Yes. CraftCV includes dedicated presets, examples, and ATS dictionaries for healthcare, education, law, skilled trades, finance, creative arts, government, students, and business.',
  },
  {
    q: 'Do exported PDFs contain selectable text for ATS screening?',
    a: 'Yes. Exports generate clean, selectable vector text in reading order rather than flattened images.',
  },
  {
    q: 'When should I use 1-Page Resume vs. Multi-Page CV?',
    a: 'Use 1-Page Resume for standard industry applications with overflow warnings. Switch to Multi-Page CV for academic, medical, legal, or research CVs.',
  },
  {
    q: 'Is my resume data private?',
    a: 'Yes. Editing, ATS scoring, and job keyword matching run 100% locally in your browser. Cloud sync is optional if you sign in.',
  },
];

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

interface ScaledResumePreviewProps {
  data: ReturnType<typeof getSampleResumeData>;
  customization: ReturnType<typeof createDefaultCustomization>;
  className?: string;
}

function ScaledResumePreview({
  data,
  customization,
  className = '',
}: ScaledResumePreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.45);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const width = el.clientWidth;
      if (width > 0) {
        setScale(width / A4_WIDTH_PX);
      }
    };

    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={containerRef} className={`relative w-full overflow-hidden bg-white ${className}`}>
      <div
        className="pointer-events-none absolute top-0 left-0 origin-top-left bg-white"
        style={{
          width: `${A4_WIDTH_PX}px`,
          height: `${A4_HEIGHT_PX}px`,
          transform: `scale(${scale})`,
        }}
      >
        <TemplateRenderer data={data} customization={customization} mode="resume" />
      </div>
    </div>
  );
}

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
        message: `Please sign in first to use the ${templateName} template.`,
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
    <div className="min-h-screen bg-canvas-page text-ink-primary">
      {/* Sticky Translucent Navbar */}
      <header className="sticky top-0 z-40 border-b border-hairline bg-canvas-page/80 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-app items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-control bg-accent text-white">
              <FileText size={15} strokeWidth={1.5} />
            </span>
            <span className="font-display text-[15px] font-semibold tracking-tight text-ink-primary">
              CraftCV
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-[13px] text-ink-secondary md:flex">
            <a href="#templates" className="ui-transition hover:text-ink-primary">
              Templates
            </a>
            <a href="#professions" className="ui-transition hover:text-ink-primary">
              Professions
            </a>
            <a href="#features" className="ui-transition hover:text-ink-primary">
              Features
            </a>
            <a href="#faq" className="ui-transition hover:text-ink-primary">
              FAQ
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              {darkMode ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={logout}
                title={`Signed in as ${authUser.email} (click to sign out)`}
                className="ui-transition hidden h-8 items-center gap-1.5 rounded-control px-2.5 text-[13px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary sm:inline-flex cursor-pointer"
              >
                <User size={14} strokeWidth={1.5} className="text-teal-500" />
                {authUser.name.split(' ')[0]}
              </button>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => openAuthModal()}>
                <LogIn size={14} strokeWidth={1.5} />
                Sign in
              </Button>
            )}

            <Button variant="primary" size="sm" onClick={() => setView('builder')}>
              {resumes.length > 0 ? 'Open builder' : 'Start building'}
              <ArrowRight size={14} strokeWidth={1.5} />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero with subtle 6-8% indigo->teal wash */}
      <section className="hero-wash border-b border-hairline py-16 sm:py-24">
        <div className="mx-auto grid max-w-app items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <Badge tone="neutral">Private, browser-first · 11 career presets</Badge>

            <h1 className="font-display text-hero-sm font-semibold text-ink-primary sm:text-hero">
              Resumes built for clarity, in any profession.
            </h1>

            <p className="max-w-prose text-[15px] leading-relaxed text-ink-secondary">
              Create an ATS-checked resume or academic CV in minutes. Switch templates without
              retyping, match keywords against any job description, and export crisp selectable-text
              PDFs.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button variant="primary" size="md" onClick={() => setView('builder')}>
                Create your resume
                <ArrowRight size={15} strokeWidth={1.5} />
              </Button>
              <a
                href="#templates"
                className="ui-transition inline-flex items-center gap-1 text-[13px] font-medium text-ink-secondary hover:text-ink-primary"
              >
                Browse templates
                <ArrowRight size={14} strokeWidth={1.5} />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 text-[12px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-teal-500" />
                Client-side ATS scoring
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-teal-500" />
                8 calm templates
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={14} strokeWidth={1.5} className="text-teal-500" />
                Selectable PDF text
              </span>
            </div>
          </div>

          {/* Calm Preview Frame */}
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-[380px] rounded-card border border-hairline bg-canvas-surface p-3 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="text-[12px] text-ink-muted">
                  Preview · {activeTemplate.name}
                </span>
                <Badge tone="teal">ATS Ready</Badge>
              </div>
              <ScaledResumePreview
                data={heroSampleData}
                customization={heroCustomization}
                className="aspect-[794/1123] rounded-control border border-hairline"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 3-Step Strip */}
      <section className="border-b border-hairline py-16">
        <div className="mx-auto max-w-app px-5 sm:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Pick your field',
                desc: 'Start with tailored sections and examples for Healthcare, Teaching, Law, Trades, Business, or Tech.',
              },
              {
                step: '02',
                title: 'Write with guidance',
                desc: 'Clean accordions, action verbs, and instant client-side ATS scoring against any job description.',
              },
              {
                step: '03',
                title: 'Export cleanly',
                desc: 'Switch templates on the fly, toggle ATS-safe formatting in one click, and download real PDF text.',
              },
            ].map((item) => (
              <div key={item.step} className="space-y-1.5">
                <span className="text-[12px] font-medium text-accent">{item.step}</span>
                <h2 className="font-display text-section font-semibold text-ink-primary">
                  {item.title}
                </h2>
                <p className="max-w-[40ch] text-[13px] leading-relaxed text-ink-secondary">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates Grid */}
      <section id="templates" className="border-b border-hairline py-20">
        <div className="mx-auto max-w-app px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-page font-semibold text-ink-primary sm:text-page-lg">
                Clean templates for every role
              </h2>
              <p className="mt-1 max-w-prose text-body text-ink-secondary">
                Switch layouts with one click without re-entering a single word.
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setCarouselIndex(
                    (i) => (i - 1 + TEMPLATE_REGISTRY.length) % TEMPLATE_REGISTRY.length,
                  )
                }
                aria-label="Previous template"
                className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control border border-hairline bg-canvas-surface text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
              >
                <ChevronLeft size={16} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => (i + 1) % TEMPLATE_REGISTRY.length)}
                aria-label="Next template"
                className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control border border-hairline bg-canvas-surface text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
              >
                <ChevronRight size={16} strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEMPLATE_REGISTRY.map((tpl, idx) => {
              const isHighlighted = idx === carouselIndex;
              return (
                <div
                  key={tpl.id}
                  onMouseEnter={() => setCarouselIndex(idx)}
                  className={`ui-transition flex flex-col overflow-hidden rounded-card border bg-canvas-surface ${
                    isHighlighted
                      ? 'border-accent ring-2 ring-accent/20'
                      : 'border-hairline hover:border-hairline-strong'
                  }`}
                >
                  <ScaledResumePreview
                    data={heroSampleData}
                    customization={{
                      ...createDefaultCustomization('business'),
                      templateId: tpl.id,
                    }}
                    className="h-52 border-b border-hairline"
                  />
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-[14px] font-semibold text-ink-primary">
                        {tpl.name}
                      </h3>
                      <span className="text-[11px] text-ink-muted">{tpl.badge}</span>
                    </div>
                    <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
                      {tpl.description}
                    </p>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="mt-3 w-full"
                      onClick={() => startWithTemplate(tpl.id, tpl.name)}
                    >
                      Use {tpl.name}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Professions Presets */}
      <section id="professions" className="border-b border-hairline py-20">
        <div className="mx-auto max-w-app px-5 sm:px-8">
          <div className="max-w-prose">
            <h2 className="font-display text-page font-semibold text-ink-primary sm:text-page-lg">
              Tailored for your career
            </h2>
            <p className="mt-1 text-body text-ink-secondary">
              Pick a profession to start with realistic sample content, section order, and ATS
              keywords.
            </p>
          </div>

          <div className="mt-8 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {DOMAIN_PRESETS.filter((d) => d.id !== 'general').map((domain) => {
              const Icon = DOMAIN_ICONS[domain.iconName] ?? Briefcase;
              return (
                <button
                  key={domain.id}
                  type="button"
                  onClick={() => startWithDomain(domain.id)}
                  className="ui-transition group flex flex-col items-start rounded-card border border-hairline bg-canvas-surface p-4 text-left hover:border-hairline-strong hover:shadow-sm cursor-pointer"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-control bg-accent-tint text-accent">
                    <Icon size={16} strokeWidth={1.5} />
                  </span>
                  <h3 className="mt-3 font-display text-[14px] font-semibold text-ink-primary">
                    {domain.name}
                  </h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-ink-secondary">
                    {domain.tagline}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="border-b border-hairline py-20">
        <div className="mx-auto max-w-app px-5 sm:px-8">
          <div className="max-w-prose">
            <h2 className="font-display text-page font-semibold text-ink-primary sm:text-page-lg">
              Focused tools without clutter
            </h2>
            <p className="mt-1 text-body text-ink-secondary">
              Everything required to write, check, and ship applications cleanly.
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: ShieldCheck,
                title: 'Offline ATS Score & Job Matcher',
                desc: 'Check keyword coverage, formatting hazards, and bullet impact in the browser with zero data uploaded.',
              },
              {
                icon: Layers,
                title: '14 Structured + Custom Sections',
                desc: 'Add licenses, publications, rotations, volunteering, or your own custom sections cleanly.',
              },
              {
                icon: SlidersHorizontal,
                title: 'Flexible Styling & Reordering',
                desc: 'Drag-and-drop section ordering, subtle palettes, curated font pairings, and A4 or US Letter sizing.',
              },
              {
                icon: Download,
                title: 'Selectable-Text PDF & ATS Report',
                desc: 'Export clean PDF documents with proper titles, plus a one-page ATS summary and JSON backups.',
              },
              {
                icon: BookOpen,
                title: 'Resume & Multi-Page CV Modes',
                desc: 'Stay concise on one page for industry applications or expand seamlessly for academic CVs.',
              },
              {
                icon: Sparkles,
                title: 'Multiple Resumes, Saved Locally',
                desc: 'Keep tailored versions for different applications side by side with instant local persistence.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="space-y-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-control border border-hairline bg-canvas-surface text-ink-primary">
                    <Icon size={16} strokeWidth={1.5} />
                  </div>
                  <h3 className="font-display text-[15px] font-semibold text-ink-primary">
                    {feat.title}
                  </h3>
                  <p className="text-[13px] leading-relaxed text-ink-secondary">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20">
        <div className="mx-auto max-w-2xl px-5 sm:px-8">
          <h2 className="font-display text-page font-semibold text-ink-primary sm:text-page-lg">
            Frequently asked questions
          </h2>
          <div className="mt-6 divide-y divide-hairline border-t border-b border-hairline">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-[14px] font-medium text-ink-primary cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      size={16}
                      strokeWidth={1.5}
                      className={`ui-transition shrink-0 text-ink-muted ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-[13px] leading-relaxed text-ink-secondary max-w-prose">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-hairline py-8">
        <div className="mx-auto flex max-w-app flex-col items-center justify-between gap-3 px-5 sm:flex-row sm:px-8">
          <div className="flex items-center gap-2 text-[13px] text-ink-secondary">
            <FileText size={15} strokeWidth={1.5} className="text-accent" />
            <span className="font-display font-semibold text-ink-primary">CraftCV</span>
            <span className="text-ink-muted">— Resumes &amp; CVs for every career</span>
          </div>
          <p className="text-[12px] text-ink-muted">
            Client-side privacy · Selectable PDF export
          </p>
        </div>
      </footer>
    </div>
  );
}
