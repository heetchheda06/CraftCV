import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from 'react';
import Lenis from 'lenis';
import { useReducedMotion } from 'framer-motion';
import { COPY } from '../../content/copy';
import { LinkedInImportModal } from '../../features/import/LinkedInImportModal';
import { ResumeImportModal } from '../../features/import/ResumeImportModal';
import { useAuthStore } from '../../store/useAuthStore';
import { useResumeStore } from '../../store/useResumeStore';
import type { DomainId, TemplateId } from '../../types/resume';
import { Hero } from './Hero';
import { Navbar } from './Navbar';

const HowItWorks = lazy(() =>
  import('./HowItWorks').then((m) => ({ default: m.HowItWorks }))
);
const DesignsCarousel3D = lazy(() =>
  import('./DesignsCarousel3D').then((m) => ({ default: m.DesignsCarousel3D }))
);
const ProfessionPicker = lazy(() =>
  import('./ProfessionPicker').then((m) => ({ default: m.ProfessionPicker }))
);
const FeaturesBento = lazy(() =>
  import('./FeaturesBento').then((m) => ({ default: m.FeaturesBento }))
);
const FAQ = lazy(() => import('./FAQ').then((m) => ({ default: m.FAQ })));
const FinalCTA = lazy(() =>
  import('./FinalCTA').then((m) => ({ default: m.FinalCTA }))
);
const Footer = lazy(() => import('./Footer').then((m) => ({ default: m.Footer })));

export function HomePage() {
  const prefersReduced = Boolean(useReducedMotion());
  const darkMode = useResumeStore((s) => s.darkMode);
  const toggleDarkMode = useResumeStore((s) => s.toggleDarkMode);
  const setView = useResumeStore((s) => s.setView);
  const createResume = useResumeStore((s) => s.createResume);
  const resumes = useResumeStore((s) => s.resumes);
  const authUser = useAuthStore((s) => s.user);
  const openAuthModal = useAuthStore((s) => s.openAuthModal);
  const logout = useAuthStore((s) => s.logout);

  const [resumeImportOpen, setResumeImportOpen] = useState(false);
  const [linkedinImportOpen, setLinkedinImportOpen] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: -999, y: -999 });
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    if (prefersReduced) return;
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = window.requestAnimationFrame(raf);
    };
    rafId = window.requestAnimationFrame(raf);

    return () => {
      window.cancelAnimationFrame(rafId);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReduced]);

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -68 });
    } else {
      el.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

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

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    setCursorPos({ x: e.clientX, y: e.clientY });
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      className="relative min-h-screen bg-[#FAFAFB] text-slate-900 dark:bg-slate-950 dark:text-white"
    >
      {/* Soft desktop cursor glow */}
      {!prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-30 hidden lg:block"
          style={{
            background: `radial-gradient(420px circle at ${cursorPos.x}px ${cursorPos.y}px, rgba(99, 102, 241, 0.08), transparent 70%)`,
          }}
        />
      )}

      <Navbar
        darkMode={darkMode}
        onToggleDarkMode={toggleDarkMode}
        authUser={authUser}
        hasResumes={resumes.some((r) => !r.deletedAt)}
        onOpenAuth={() => openAuthModal()}
        onLogout={logout}
        onOpenBuilder={() => setView('builder')}
        onNavigateSection={scrollToSection}
      />

      <main>
        <Hero
          darkMode={darkMode}
          onStartBuilder={() => setView('builder')}
          onSeeDesigns={() => scrollToSection('templates')}
          onOpenResumeImport={() => setResumeImportOpen(true)}
          onOpenLinkedInImport={() => setLinkedinImportOpen(true)}
        />

        <Suspense fallback={null}>
          <HowItWorks />
          <DesignsCarousel3D onUseTemplate={startWithTemplate} />
          <ProfessionPicker onSelectDomain={startWithDomain} />
          <FeaturesBento />
          <FAQ />
          <FinalCTA onStartBuilder={() => setView('builder')} />
        </Suspense>
      </main>

      <Suspense fallback={null}>
        <Footer
          onOpenBuilder={() => setView('builder')}
          onNavigateSection={scrollToSection}
        />
      </Suspense>

      <ResumeImportModal open={resumeImportOpen} onClose={() => setResumeImportOpen(false)} />
      <LinkedInImportModal
        open={linkedinImportOpen}
        onClose={() => setLinkedinImportOpen(false)}
      />
    </div>
  );
}

export default HomePage;
