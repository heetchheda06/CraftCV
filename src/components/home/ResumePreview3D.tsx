import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Check, Sparkles } from 'lucide-react';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { getHeroPreviewConfig, HOME_COPY } from './homeData';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const MAX_TILT_DEG = 12;

interface ResumePreview3DProps {
  pointerX: number;
  pointerY: number;
  isTouch: boolean;
}

export function ResumePreview3D({
  pointerX,
  pointerY,
  isTouch,
}: ResumePreview3DProps) {
  const prefersReduced = useReducedMotion();
  const cardRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.42);
  const [hovered, setHovered] = useState(false);

  const { template, data, customization } = getHeroPreviewConfig();
  const disable3D = Boolean(prefersReduced) || isTouch;

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawX, { stiffness: 220, damping: 20 });
  const rotateY = useSpring(rawY, { stiffness: 220, damping: 20 });
  const smoothGlareX = useSpring(glareX, { stiffness: 280, damping: 26 });
  const smoothGlareY = useSpring(glareY, { stiffness: 280, damping: 26 });

  const shadowX = useTransform(rotateY, [-MAX_TILT_DEG, MAX_TILT_DEG], [24, -24]);
  const shadowY = useTransform(rotateX, [-MAX_TILT_DEG, MAX_TILT_DEG], [-24, 24]);
  const dynamicShadow = useMotionTemplate`${shadowX}px ${shadowY}px 54px -14px rgba(79, 70, 229, 0.36)`;
  const glareBg = useMotionTemplate`radial-gradient(280px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255,255,255,0.65), rgba(255,255,255,0.12) 45%, transparent 72%)`;

  useEffect(() => {
    const el = paperRef.current;
    if (!el) return;
    const updateScale = () => {
      const w = el.clientWidth;
      if (w > 0) setScale(w / A4_WIDTH_PX);
    };
    updateScale();
    const observer = new ResizeObserver(updateScale);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (disable3D || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    rawY.set((px - 0.5) * (MAX_TILT_DEG * 2));
    rawX.set((0.5 - py) * (MAX_TILT_DEG * 2));
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  return (
    <div className="relative mx-auto w-full max-w-[400px]" style={{ perspective: '1200px' }}>
      {/* Floating glass chip: Checkmark */}
      {!prefersReduced && (
        <motion.div
          animate={{
            x: disable3D ? 0 : pointerX * -14,
            y: disable3D ? [0, -6, 0] : pointerY * -10,
          }}
          transition={
            disable3D
              ? { duration: 4, repeat: Infinity, ease: 'easeInOut' }
              : { type: 'spring', stiffness: 120, damping: 18 }
          }
          className="absolute -left-4 top-12 z-20 hidden items-center gap-2 rounded-2xl border border-white/80 bg-white/75 px-3 py-2 shadow-[0_14px_30px_-10px_rgba(20,184,166,0.35)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/75 sm:flex"
        >
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 text-white shadow-sm">
            <Check size={13} strokeWidth={2.5} />
          </span>
          <span className="text-[12px] font-semibold text-slate-800 dark:text-slate-100">
            {HOME_COPY.hero.previewBadge}
          </span>
        </motion.div>
      )}

      {/* Floating glass chip: Job-ready score ring */}
      {!prefersReduced && (
        <motion.div
          animate={{
            x: disable3D ? 0 : pointerX * 16,
            y: disable3D ? [0, 6, 0] : pointerY * 12,
          }}
          transition={
            disable3D
              ? { duration: 4.6, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }
              : { type: 'spring', stiffness: 110, damping: 18 }
          }
          className="absolute -right-5 bottom-16 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/80 bg-white/75 px-3.5 py-2.5 shadow-[0_16px_34px_-10px_rgba(99,102,241,0.35)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/75 sm:flex"
        >
          <svg width="32" height="32" viewBox="0 0 36 36" className="-rotate-90">
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="3.5"
              className="text-indigo-100 dark:text-slate-800"
            />
            <circle
              cx="18"
              cy="18"
              r="14"
              fill="none"
              stroke="url(#heroScoreGrad)"
              strokeWidth="3.5"
              strokeDasharray="88"
              strokeDashoffset="10"
              strokeLinecap="round"
            />
            <defs>
              <linearGradient id="heroScoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#4f46e5" />
                <stop offset="100%" stopColor="#d946ef" />
              </linearGradient>
            </defs>
          </svg>
          <div>
            <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
              Job-ready
            </p>
            <p className="text-[13px] font-bold text-slate-900 dark:text-white">92%</p>
          </div>
        </motion.div>
      )}

      {/* Floating glass chip: Sparkle */}
      {!prefersReduced && (
        <motion.div
          animate={{
            x: disable3D ? 0 : pointerX * 12,
            y: disable3D ? [0, -5, 0] : pointerY * -14,
          }}
          transition={
            disable3D
              ? { duration: 3.8, repeat: Infinity, ease: 'easeInOut', delay: 1.1 }
              : { type: 'spring', stiffness: 130, damping: 18 }
          }
          aria-hidden="true"
          className="absolute -right-3 top-6 z-20 hidden h-10 w-10 items-center justify-center rounded-2xl border border-white/80 bg-white/75 text-fuchsia-500 shadow-[0_12px_28px_-8px_rgba(217,70,239,0.35)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/75 sm:flex"
        >
          <Sparkles size={17} strokeWidth={1.85} />
        </motion.div>
      )}

      {/* 3D Floating Resume Paper */}
      <motion.div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => {
          if (!disable3D) setHovered(true);
        }}
        onMouseLeave={handleMouseLeave}
        animate={
          prefersReduced
            ? undefined
            : {
                y: [0, -8, 0],
              }
        }
        transition={
          prefersReduced
            ? undefined
            : { duration: 5.2, repeat: Infinity, ease: 'easeInOut' }
        }
        style={{
          transformStyle: disable3D ? undefined : 'preserve-3d',
          rotateX: disable3D ? 0 : rotateX,
          rotateY: disable3D ? 0 : rotateY,
          boxShadow: hovered && !disable3D ? dynamicShadow : undefined,
        }}
        className="relative rounded-3xl border border-white/80 bg-white/70 p-3.5 shadow-[0_24px_60px_-16px_rgba(79,70,229,0.28)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/65"
      >
        {!disable3D && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-3xl mix-blend-soft-light transition-opacity duration-200"
            style={{ opacity: hovered ? 1 : 0, background: glareBg }}
          />
        )}

        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[12px] font-medium text-slate-600 dark:text-slate-300">
            {HOME_COPY.hero.previewLabel} · {template.name}
          </span>
          <span className="inline-flex items-center rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700 dark:bg-teal-400/20 dark:text-teal-300">
            {HOME_COPY.hero.previewBadge}
          </span>
        </div>

        <div
          ref={paperRef}
          className="relative aspect-[794/1123] w-full overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-inner dark:border-white/10"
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
              customization={customization}
              mode="resume"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
