import { lazy, Suspense, useEffect, useRef, useState, type MouseEvent } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { HOME_COPY } from './homeData';
import { ResumePreview3D } from './ResumePreview3D';
import { StartFromResume } from './StartFromResume';

const Hero3DScene = lazy(() => import('./Hero3DScene'));

interface HeroProps {
  darkMode: boolean;
  onStartBuilder: () => void;
  onSeeDesigns: () => void;
  onOpenResumeImport: () => void;
  onOpenLinkedInImport: () => void;
}

export function Hero({
  darkMode,
  onStartBuilder,
  onSeeDesigns,
  onOpenResumeImport,
  onOpenLinkedInImport,
}: HeroProps) {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const [inView, setInView] = useState(true);
  const [isTouch, setIsTouch] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouch(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.05 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced || isTouch || !sectionRef.current) return;
    const rect = sectionRef.current.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setPointer({ x: nx, y: ny });
  };

  const show3DCanvas = !prefersReduced && !isTouch;

  return (
    <section
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      className="relative flex min-h-[calc(100vh-64px)] items-center overflow-hidden bg-gradient-to-br from-[#FAFAFB] via-indigo-50/40 to-violet-100/60 py-14 dark:from-slate-950 dark:via-indigo-950/35 dark:to-slate-950 sm:py-20"
    >
      {/* 3 blurred floating orbs behind hero */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: pointer.x * -24,
                  y: pointer.y * -18,
                  scale: [1, 1.07, 1],
                }
          }
          transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute -left-24 top-8 h-96 w-96 rounded-full bg-indigo-400/25 blur-3xl dark:bg-indigo-500/20"
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: pointer.x * -18,
                  y: pointer.y * -22,
                  scale: [1, 1.09, 1],
                }
          }
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
          className="absolute right-0 top-1/4 h-[28rem] w-[28rem] rounded-full bg-fuchsia-400/20 blur-3xl dark:bg-fuchsia-500/15"
        />
        <motion.div
          animate={
            prefersReduced
              ? undefined
              : {
                  x: pointer.x * -14,
                  y: pointer.y * -14,
                }
          }
          className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-sky-400/20 blur-3xl dark:bg-sky-500/15"
        />
      </div>

      <div className="relative mx-auto grid w-full max-w-app items-center gap-12 px-5 sm:px-8 lg:grid-cols-12">
        {/* Left copy + actions */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="space-y-5 lg:col-span-6"
        >
          <span className="inline-flex items-center rounded-full border border-white/80 bg-white/70 px-3.5 py-1 text-[12px] font-medium text-slate-700 shadow-2xs backdrop-blur-md dark:border-white/15 dark:bg-white/5 dark:text-slate-300">
            {HOME_COPY.hero.badge}
          </span>

          <h1 className="font-display text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl sm:leading-[1.1]">
            Build a{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-fuchsia-400">
              clear resume
            </span>{' '}
            for any job
          </h1>

          <p className="max-w-prose text-[16px] leading-relaxed text-slate-600 dark:text-slate-300">
            {HOME_COPY.hero.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-3.5 pt-1">
            <button
              type="button"
              onClick={onStartBuilder}
              className="inline-flex h-11 items-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-6 text-[14px] font-semibold text-white shadow-[0_14px_32px_-8px_rgba(99,102,241,0.6)] transition-transform hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 cursor-pointer"
            >
              {HOME_COPY.hero.primaryCta}
              <ArrowRight size={16} strokeWidth={2} />
            </button>

            <a
              href="#templates"
              onClick={(e) => {
                e.preventDefault();
                onSeeDesigns();
              }}
              className="inline-flex h-11 items-center gap-1.5 rounded-2xl border border-white/80 bg-white/65 px-5 text-[14px] font-semibold text-slate-800 shadow-sm backdrop-blur-xl transition-all hover:bg-white focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10"
            >
              {HOME_COPY.hero.secondaryCta}
              <ArrowRight size={15} strokeWidth={1.75} />
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-[12.5px] font-medium text-slate-600 dark:text-slate-300">
            {HOME_COPY.hero.highlights.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <CheckCircle2 size={15} strokeWidth={1.85} className="text-teal-500" />
                {item}
              </span>
            ))}
          </div>

          <StartFromResume
            onOpenResumeImport={onOpenResumeImport}
            onOpenLinkedInImport={onOpenLinkedInImport}
          />
        </motion.div>

        {/* Right 3D scene + floating preview paper */}
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 28, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
          className="relative py-6 lg:col-span-6"
        >
          {show3DCanvas && (
            <Suspense fallback={null}>
              <Hero3DScene
                active={inView}
                pointerX={pointer.x}
                pointerY={pointer.y}
                darkMode={darkMode}
              />
            </Suspense>
          )}

          <div className="relative z-10">
            <ResumePreview3D
              pointerX={pointer.x}
              pointerY={pointer.y}
              isTouch={isTouch}
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
