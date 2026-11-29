import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { TemplateId } from '../../types/resume';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { DESIGN_LIST, getHeroPreviewConfig, HOME_COPY } from './homeData';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

interface DesignCardPreviewProps {
  templateId: TemplateId;
}

function DesignCardPreview({ templateId }: DesignCardPreviewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.32);
  const { data, customization } = getHeroPreviewConfig();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / A4_WIDTH_PX);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      className="relative aspect-[794/920] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white dark:border-white/10"
    >
      <div
        className="pointer-events-none absolute left-0 top-0 origin-top-left bg-white"
        style={{
          width: `${A4_WIDTH_PX}px`,
          height: `${A4_HEIGHT_PX}px`,
          transform: `scale(${scale})`,
        }}
      >
        <TemplateRenderer
          data={data}
          customization={{ ...customization, templateId }}
          mode="resume"
        />
      </div>
    </div>
  );
}

interface CoverflowCardProps {
  tpl: (typeof DESIGN_LIST)[number];
  offset: number;
  isTouch: boolean;
  prefersReduced: boolean;
  onFocusCard: () => void;
  onUseTemplate: () => void;
}

function CoverflowCard({
  tpl,
  offset,
  isTouch,
  prefersReduced,
  onFocusCard,
  onUseTemplate,
}: CoverflowCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);
  const isCenter = offset === 0;
  const disableTilt = prefersReduced || isTouch || !isCenter;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawX, { stiffness: 240, damping: 22 });
  const rotateY = useSpring(rawY, { stiffness: 240, damping: 22 });
  const glareBg = useMotionTemplate`radial-gradient(240px circle at ${glareX}% ${glareY}%, rgba(255,255,255,0.65), transparent 72%)`;

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (disableTilt || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawY.set((px - 0.5) * 18);
    rawX.set((0.5 - py) * 18);
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  const abs = Math.abs(offset);
  const translateX = offset * 235;
  const coverflowRotY = offset === 0 ? 0 : offset > 0 ? -24 : 24;
  const scale = isCenter ? 1 : Math.max(0.76, 0.9 - abs * 0.08);
  const opacity = abs > 2 ? 0 : isCenter ? 1 : Math.max(0.45, 0.85 - abs * 0.2);

  return (
    <motion.div
      ref={cardRef}
      onClick={() => {
        if (!isCenter) onFocusCard();
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => {
        if (!disableTilt) setHovered(true);
      }}
      onMouseLeave={handleMouseLeave}
      animate={{
        x: translateX,
        scale,
        opacity,
        rotateY: prefersReduced ? 0 : coverflowRotY,
        zIndex: 20 - abs,
      }}
      transition={{ type: 'spring', stiffness: 220, damping: 24 }}
      style={{
        transformStyle: 'preserve-3d',
        rotateX: disableTilt ? 0 : rotateX,
        filter: !isCenter && abs >= 1 && !prefersReduced ? `blur(${abs * 1.2}px)` : 'none',
      }}
      className={`absolute left-1/2 top-0 w-[290px] -ml-[145px] sm:w-[320px] sm:-ml-[160px] rounded-3xl border p-4 backdrop-blur-xl transition-colors ${
        isCenter
          ? 'border-indigo-300/90 bg-white/80 shadow-[0_26px_64px_-16px_rgba(79,70,229,0.34)] dark:border-indigo-400/50 dark:bg-slate-900/80'
          : 'cursor-pointer border-white/60 bg-white/55 shadow-[0_14px_34px_-14px_rgba(15,23,42,0.18)] dark:border-white/10 dark:bg-slate-900/55'
      }`}
    >
      {!disableTilt && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-3xl mix-blend-soft-light transition-opacity duration-200"
          style={{ opacity: hovered ? 1 : 0, background: glareBg }}
        />
      )}

      {/* Tag chip popping out at translateZ */}
      <motion.div
        style={{
          rotateY: disableTilt ? 0 : rotateY,
          transformStyle: 'preserve-3d',
        }}
      >
        <span
          style={{ transform: prefersReduced ? undefined : 'translateZ(36px)' }}
          className="absolute right-2 top-2 z-20 inline-flex items-center rounded-full border border-white/80 bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 shadow-md backdrop-blur-md dark:border-white/20 dark:bg-indigo-950/90 dark:text-indigo-200"
        >
          {tpl.badge}
        </span>

        <div style={{ transform: prefersReduced ? undefined : 'translateZ(12px)' }}>
          <DesignCardPreview templateId={tpl.id} />
        </div>

        <div
          style={{ transform: prefersReduced ? undefined : 'translateZ(24px)' }}
          className="mt-3.5"
        >
          <h3 className="font-display text-[15px] font-bold text-slate-900 dark:text-white">
            {tpl.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-300">
            {tpl.description}
          </p>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onUseTemplate();
            }}
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-3 py-2 text-[12.5px] font-semibold text-white shadow-[0_8px_20px_-6px_rgba(99,102,241,0.5)] transition-transform hover:scale-[1.02] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 cursor-pointer"
          >
            {HOME_COPY.designs.usePrefix} {tpl.name}
            <ArrowRight size={13} strokeWidth={2} />
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

interface DesignsCarousel3DProps {
  onUseTemplate: (templateId: TemplateId, templateName: string) => void;
}

export function DesignsCarousel3D({ onUseTemplate }: DesignsCarousel3DProps) {
  const prefersReduced = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouch(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  const total = DESIGN_LIST.length;
  const prev = () => setActiveIndex((i) => (i - 1 + total) % total);
  const next = () => setActiveIndex((i) => (i + 1) % total);

  const handleKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      prev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      next();
    }
  };

  const getWrappedOffset = (idx: number) => {
    let diff = idx - activeIndex;
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;
    return diff;
  };

  return (
    <section
      id="templates"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={HOME_COPY.designs.title}
      className="relative overflow-hidden py-16 focus:outline-none sm:py-24"
    >
      <div className="mx-auto max-w-app px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              {HOME_COPY.designs.title}
            </h2>
            <p className="mt-1.5 max-w-prose text-sm text-slate-600 dark:text-slate-300 sm:text-base">
              {HOME_COPY.designs.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label={HOME_COPY.designs.prevLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-slate-700 shadow-sm backdrop-blur-xl transition-all hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
            >
              <ChevronLeft size={18} strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={HOME_COPY.designs.nextLabel}
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/80 bg-white/70 text-slate-700 shadow-sm backdrop-blur-xl transition-all hover:bg-white hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/5 dark:text-slate-200 dark:hover:bg-white/10 cursor-pointer"
            >
              <ChevronRight size={18} strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Desktop 3D Coverflow Stage */}
        <motion.div
          drag={prefersReduced ? false : 'x'}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.12}
          onDragEnd={(_, info) => {
            if (info.offset.x < -50) next();
            else if (info.offset.x > 50) prev();
          }}
          style={{ perspective: '1200px' }}
          className="relative mt-10 hidden h-[500px] items-center justify-center overflow-visible md:flex"
        >
          {DESIGN_LIST.map((tpl, idx) => (
            <CoverflowCard
              key={tpl.id}
              tpl={tpl}
              offset={getWrappedOffset(idx)}
              isTouch={isTouch}
              prefersReduced={prefersReduced}
              onFocusCard={() => setActiveIndex(idx)}
              onUseTemplate={() => onUseTemplate(tpl.id, tpl.name)}
            />
          ))}
        </motion.div>

        {/* Mobile / Tablet Responsive Grid */}
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 md:hidden">
          {DESIGN_LIST.map((tpl) => (
            <div
              key={tpl.id}
              className="relative flex flex-col rounded-3xl border border-white/70 bg-white/65 p-4 shadow-[0_14px_36px_-14px_rgba(79,70,229,0.2)] backdrop-blur-xl dark:border-white/15 dark:bg-white/5"
            >
              <span className="absolute right-6 top-6 z-10 inline-flex items-center rounded-full border border-white/80 bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-indigo-700 shadow-sm dark:border-white/15 dark:bg-indigo-950/90 dark:text-indigo-200">
                {tpl.badge}
              </span>
              <DesignCardPreview templateId={tpl.id} />
              <div className="mt-3.5 flex flex-1 flex-col">
                <h3 className="font-display text-[15px] font-bold text-slate-900 dark:text-white">
                  {tpl.name}
                </h3>
                <p className="mt-1 flex-1 text-[12.5px] leading-relaxed text-slate-500 dark:text-slate-300">
                  {tpl.description}
                </p>
                <button
                  type="button"
                  onClick={() => onUseTemplate(tpl.id, tpl.name)}
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-3 py-2 text-[12.5px] font-semibold text-white shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 cursor-pointer"
                >
                  {HOME_COPY.designs.usePrefix} {tpl.name}
                  <ArrowRight size={13} strokeWidth={2} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Dot indicators for coverflow */}
        <div className="mt-4 hidden items-center justify-center gap-2 md:flex">
          {DESIGN_LIST.map((tpl, idx) => (
            <button
              key={tpl.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={tpl.name}
              className={`h-2 rounded-full transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 cursor-pointer ${
                idx === activeIndex
                  ? 'w-6 bg-gradient-to-r from-indigo-600 to-fuchsia-600'
                  : 'w-2 bg-slate-300 hover:bg-slate-400 dark:bg-slate-700'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
