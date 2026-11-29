import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Cpu,
  Download,
  FileText,
  FileUp,
  GraduationCap,
  Landmark,
  Layers,
  Link2,
  LogIn,
  Moon,
  Palette,
  Scale,
  ShieldCheck,
  Sparkles,
  Stethoscope,
  Sun,
  TrendingUp,
  User,
  Wrench,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import { createDefaultCustomization, getSampleResumeData } from '../../data/sampleResumes';
import { LinkedInImportModal } from '../../features/import/LinkedInImportModal';
import { ResumeImportModal } from '../../features/import/ResumeImportModal';
import { useAuthStore } from '../../store/useAuthStore';
import { useResumeStore } from '../../store/useResumeStore';
import type { DomainId, TemplateId } from '../../types/resume';
import { TEMPLATE_REGISTRY } from '../templates/registry';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { Badge, Button } from '../ui';
import { ProfessionsSection3D } from './ProfessionsSection3D';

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

const FAQ_ITEMS = COPY.landing.faq.items;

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
  const [resumeImportOpen, setResumeImportOpen] = useState(false);
  const [linkedinImportOpen, setLinkedinImportOpen] = useState(false);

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
        message: COPY.landing.designs.signInToUse(templateName),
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
              {COPY.brand}
            </span>
          </div>

          <nav className="hidden items-center gap-6 text-[13px] text-ink-secondary md:flex">
            <a href="#templates" className="ui-transition hover:text-ink-primary">
              {COPY.landing.nav.designs}
            </a>
            <a href="#professions" className="ui-transition hover:text-ink-primary">
              {COPY.landing.nav.fields}
            </a>
            <a href="#features" className="ui-transition hover:text-ink-primary">
              {COPY.landing.nav.features}
            </a>
            <a href="#faq" className="ui-transition hover:text-ink-primary">
              {COPY.landing.nav.faq}
            </a>
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? COPY.common.lightMode : COPY.common.darkMode}
              className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              {darkMode ? <Sun size={16} strokeWidth={1.5} /> : <Moon size={16} strokeWidth={1.5} />}
            </button>

            {authUser ? (
              <button
                type="button"
                onClick={logout}
                title={COPY.toolbar.signedInAs(authUser.email)}
                className="ui-transition hidden h-8 items-center gap-1.5 rounded-control px-2.5 text-[13px] font-medium text-ink-secondary hover:bg-canvas-subtle hover:text-ink-primary sm:inline-flex cursor-pointer"
              >
                <User size={14} strokeWidth={1.5} className="text-teal-500" />
                {authUser.name.split(' ')[0]}
              </button>
            ) : (
              <Button variant="ghost" size="sm" onClick={() => openAuthModal()}>
                <LogIn size={14} strokeWidth={1.5} />
                {COPY.common.signIn}
              </Button>
            )}

            <Button variant="primary" size="sm" onClick={() => setView('builder')}>
              {resumes.length > 0 ? COPY.landing.nav.openBuilder : COPY.landing.nav.startBuilding}
              <ArrowRight size={14} strokeWidth={1.5} />
            </Button>
          </div>
        </div>
      </header>

      {/* Hero with subtle 6-8% indigo->teal wash */}
      <section className="hero-wash border-b border-hairline py-16 sm:py-24">
        <div className="mx-auto grid max-w-app items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-6">
            <Badge tone="neutral">{COPY.landing.hero.badge}</Badge>

            <h1 className="font-display text-hero-sm font-semibold text-ink-primary sm:text-hero">
              {COPY.landing.hero.headline}
            </h1>

            <p className="max-w-prose text-[15px] leading-relaxed text-ink-secondary">
              {COPY.landing.hero.subheadline}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button variant="primary" size="md" onClick={() => setView('builder')}>
                {COPY.landing.hero.primaryCta}
                <ArrowRight size={15} strokeWidth={1.5} />
              </Button>
              <a
                href="#templates"
                className="ui-transition inline-flex items-center gap-1 text-[13px] font-medium text-ink-secondary hover:text-ink-primary"
              >
                {COPY.landing.hero.secondaryCta}
                <ArrowRight size={14} strokeWidth={1.5} />
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 pt-2 text-[12px] text-ink-muted">
              {COPY.landing.hero.highlights.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 size={14} strokeWidth={1.5} className="text-teal-500" />
                  {item}
                </span>
              ))}
            </div>

            {/* Start from old resume / LinkedIn card */}
            <div className="mt-4 rounded-card border border-hairline bg-canvas-surface/85 p-3.5 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-[13px] font-semibold text-ink-primary">
                    {COPY.resumeImport.landingTitle}
                  </p>
                  <p className="text-[12px] text-ink-muted">
                    {COPY.resumeImport.landingDesc}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setResumeImportOpen(true)}
                  >
                    <FileUp size={13} strokeWidth={1.5} />
                    {COPY.resumeImport.landingButton}
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setLinkedinImportOpen(true)}
                  >
                    <Link2 size={13} strokeWidth={1.5} />
                    {COPY.linkedinImport.button}
                  </Button>
                </div>
              </div>
            </div>
          </div>

          {/* Calm Preview Frame */}
          <div className="lg:col-span-6">
            <div className="mx-auto max-w-[380px] rounded-card border border-hairline bg-canvas-surface p-3 shadow-sm">
              <div className="mb-2.5 flex items-center justify-between px-1">
                <span className="text-[12px] text-ink-muted">
                  {COPY.landing.hero.previewLabel} · {activeTemplate.name}
                </span>
                <Badge tone="teal">{COPY.landing.hero.previewBadge}</Badge>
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
            {COPY.landing.steps.items.map((item) => (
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

      {/* Designs Grid */}
      <section id="templates" className="border-b border-hairline py-20">
        <div className="mx-auto max-w-app px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-page font-semibold text-ink-primary sm:text-page-lg">
                {COPY.landing.designs.title}
              </h2>
              <p className="mt-1 max-w-prose text-body text-ink-secondary">
                {COPY.landing.designs.subtitle}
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
                aria-label={COPY.landing.designs.prevLabel}
                className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control border border-hairline bg-canvas-surface text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
              >
                <ChevronLeft size={16} strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setCarouselIndex((i) => (i + 1) % TEMPLATE_REGISTRY.length)}
                aria-label={COPY.landing.designs.nextLabel}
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
                      {COPY.landing.designs.usePrefix} {tpl.name}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Interactive 3D Professions Section */}
      <ProfessionsSection3D
        icons={DOMAIN_ICONS}
        subtitle={COPY.landing.fields.subtitle}
        ctaLabel={COPY.landing.fields.usePreset}
        onSelectDomain={startWithDomain}
      />

      {/* Features */}
      <section id="features" className="border-b border-hairline py-20">
        <div className="mx-auto max-w-app px-5 sm:px-8">
          <div className="max-w-prose">
            <h2 className="font-display text-page font-semibold text-ink-primary sm:text-page-lg">
              {COPY.landing.features.title}
            </h2>
            <p className="mt-1 text-body text-ink-secondary">
              {COPY.landing.features.subtitle}
            </p>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            {[
              { icon: ShieldCheck, ...COPY.landing.features.items[0] },
              { icon: Layers, ...COPY.landing.features.items[1] },
              { icon: Download, ...COPY.landing.features.items[2] },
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
            {COPY.landing.faq.title}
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
            <span className="font-display font-semibold text-ink-primary">{COPY.brand}</span>
            <span className="text-ink-muted">— {COPY.landing.footer.tagline}</span>
          </div>
          <div className="flex items-center gap-4 text-[12px] text-ink-muted">
            <a href="#templates" className="hover:text-ink-primary">
              {COPY.landing.footer.designs}
            </a>
            <a href="#professions" className="hover:text-ink-primary">
              {COPY.landing.footer.fields}
            </a>
            <button
              type="button"
              onClick={() => setView('builder')}
              className="hover:text-ink-primary cursor-pointer"
            >
              {COPY.landing.footer.openBuilder}
            </button>
          </div>
        </div>
      </footer>
      <ResumeImportModal open={resumeImportOpen} onClose={() => setResumeImportOpen(false)} />
      <LinkedInImportModal open={linkedinImportOpen} onClose={() => setLinkedinImportOpen(false)} />
    </div>
  );
}
