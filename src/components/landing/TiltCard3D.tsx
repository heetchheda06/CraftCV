import { useEffect, useRef, useState, type MouseEvent } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowRight, Check, type LucideIcon } from 'lucide-react';

export interface TiltCard3DTheme {
  tileGradient: string;
  tileGlow: string;
}

export interface TiltCard3DProps {
  title: string;
  description: string;
  icon: LucideIcon;
  theme: TiltCard3DTheme;
  index: number;
  selected?: boolean;
  ctaLabel?: string;
  onSelect: () => void;
}

const MAX_TILT_DEG = 12;
const SPRING_CONFIG = { stiffness: 260, damping: 22, mass: 0.6 };

export function TiltCard3D({
  title,
  description,
  icon: Icon,
  theme,
  index,
  selected = false,
  ctaLabel = 'Start here',
  onSelect,
}: TiltCard3DProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const prefersReduced = useReducedMotion();
  const [isTouch, setIsTouch] = useState(false);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      setIsTouch(window.matchMedia('(pointer: coarse)').matches);
    }
  }, []);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const glareX = useMotionValue(50);
  const glareY = useMotionValue(50);

  const rotateX = useSpring(rawX, SPRING_CONFIG);
  const rotateY = useSpring(rawY, SPRING_CONFIG);
  const smoothGlareX = useSpring(glareX, { stiffness: 300, damping: 28 });
  const smoothGlareY = useSpring(glareY, { stiffness: 300, damping: 28 });

  // Shift shadow opposite to tilt direction
  const shadowX = useTransform(rotateY, [-MAX_TILT_DEG, MAX_TILT_DEG], [14, -14]);
  const shadowY = useTransform(rotateX, [-MAX_TILT_DEG, MAX_TILT_DEG], [-14, 14]);
  const dynamicShadow = useMotionTemplate`${shadowX}px ${shadowY}px 32px -10px rgba(79, 70, 229, 0.22)`;
  const glareBackground = useMotionTemplate`radial-gradient(240px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 255, 255, 0.52), rgba(99, 102, 241, 0.14) 45%, transparent 72%)`;

  const disableTilt = Boolean(prefersReduced) || isTouch;

  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (disableTilt) return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    rawY.set((px - 0.5) * (MAX_TILT_DEG * 2));
    rawX.set((0.5 - py) * (MAX_TILT_DEG * 2));
    glareX.set(px * 100);
    glareY.set(py * 100);
  };

  const handleMouseEnter = () => {
    if (!disableTilt) setHovered(true);
  };

  const handleMouseLeave = () => {
    setHovered(false);
    rawX.set(0);
    rawY.set(0);
    glareX.set(50);
    glareY.set(50);
  };

  return (
    <motion.div
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 28, rotateX: -20 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.5,
        delay: prefersReduced ? 0 : index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="perspective-1200 h-full"
    >
      <motion.button
        ref={cardRef}
        type="button"
        onClick={onSelect}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        animate={
          isTouch && !prefersReduced
            ? { y: [0, -5, 0] }
            : selected
              ? { scale: 1.02 }
              : { scale: 1 }
        }
        transition={
          isTouch && !prefersReduced
            ? {
                duration: 3.6,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: (index % 4) * 0.35,
              }
            : { type: 'spring', stiffness: 260, damping: 20 }
        }
        whileHover={disableTilt ? undefined : { scale: 1.04 }}
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        style={{
          transformStyle: 'preserve-3d',
          rotateX: disableTilt ? 0 : rotateX,
          rotateY: disableTilt ? 0 : rotateY,
          boxShadow: hovered && !disableTilt ? dynamicShadow : undefined,
        }}
        className={`group preserve-3d relative flex h-full w-full flex-col items-start rounded-3xl border p-5 text-left will-change-transform backdrop-blur-xl transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/60 focus-visible:ring-offset-2 cursor-pointer ${
          selected
            ? 'border-indigo-400/90 bg-white/85 ring-2 ring-indigo-500/35 shadow-[0_18px_40px_-14px_rgba(99,102,241,0.32)] dark:border-indigo-400/70 dark:bg-slate-900/80'
            : 'border-white/70 bg-white/60 shadow-[0_8px_24px_-12px_rgba(15,23,42,0.1)] hover:border-indigo-300/80 dark:border-white/15 dark:bg-slate-900/60 dark:hover:border-indigo-400/50'
        }`}
      >
        {/* Background plate at translateZ(0) with top-edge inner highlight */}
        <span
          aria-hidden="true"
          style={{ transform: 'translateZ(0px)' }}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
        >
          <span className="absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/30" />
          {!disableTilt && (
            <motion.span
              className="absolute inset-0 transition-opacity duration-200"
              style={{
                opacity: hovered ? 1 : 0,
                background: glareBackground,
              }}
            />
          )}
        </span>

        {/* Selected checkmark badge */}
        {selected && (
          <motion.span
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 22 }}
            style={{ transform: 'translateZ(48px)' }}
            className="absolute right-4 top-4 inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm"
            aria-label="Selected"
          >
            <Check size={13} strokeWidth={2.25} />
          </motion.span>
        )}

        {/* Glossy 3D icon tile popping out at translateZ(60px) */}
        <motion.div
          style={{ transform: 'translateZ(60px)' }}
          animate={
            hovered && !disableTilt
              ? { y: -4, rotateZ: -4 }
              : { y: 0, rotateZ: 0 }
          }
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className="preserve-3d relative"
        >
          {/* Soft colored shadow below icon tile */}
          <span
            aria-hidden="true"
            className={`absolute -bottom-2 inset-x-1.5 h-3 rounded-full blur-md opacity-55 transition-opacity duration-200 group-hover:opacity-80 ${theme.tileGlow}`}
          />
          <span
            className={`relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.tileGradient} text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.55),inset_0_-2px_4px_rgba(0,0,0,0.18)] ring-1 ring-white/40`}
          >
            <Icon size={21} strokeWidth={1.75} />
          </span>
        </motion.div>

        {/* Title and description at translateZ(30px) */}
        <div
          style={{ transform: 'translateZ(30px)' }}
          className="preserve-3d relative mt-4 flex flex-1 flex-col"
        >
          <h3 className="font-display text-[15px] font-semibold tracking-tight text-ink-primary">
            {title}
          </h3>
          <p className="mt-1.5 flex-1 text-[12.5px] leading-relaxed text-ink-muted">
            {description}
          </p>

          <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-indigo-600 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100 dark:text-indigo-400">
            {ctaLabel}
            <ArrowRight size={13} strokeWidth={1.75} />
          </span>
        </div>
      </motion.button>
    </motion.div>
  );
}
