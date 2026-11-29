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

const MAX_TILT_DEG = 16;
const SPRING_CONFIG = { stiffness: 260, damping: 20, mass: 0.6 };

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

  // Heavy indigo shadow (60px blur) that shifts opposite to the tilt direction
  const shadowX = useTransform(rotateY, [-MAX_TILT_DEG, MAX_TILT_DEG], [22, -22]);
  const shadowY = useTransform(rotateX, [-MAX_TILT_DEG, MAX_TILT_DEG], [-22, 22]);
  const dynamicShadow = useMotionTemplate`${shadowX}px ${shadowY}px 60px -12px rgba(79, 70, 229, 0.35)`;
  const glareBackground = useMotionTemplate`radial-gradient(260px circle at ${smoothGlareX}% ${smoothGlareY}%, rgba(255, 255, 255, 0.78), rgba(255, 255, 255, 0.18) 45%, transparent 72%)`;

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
      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 50, rotateX: -25 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{
        duration: 0.55,
        delay: prefersReduced ? 0 : index * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      style={{ perspective: '1000px' }}
      className="h-full"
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
            ? { y: [0, -6, 0] }
            : selected
              ? { scale: 1.03 }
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
        whileHover={disableTilt ? undefined : { scale: 1.05 }}
        whileTap={prefersReduced ? undefined : { scale: 0.97 }}
        style={{
          transformStyle: 'preserve-3d',
          rotateX: disableTilt ? 0 : rotateX,
          rotateY: disableTilt ? 0 : rotateY,
          boxShadow: hovered && !disableTilt ? dynamicShadow : undefined,
        }}
        className={`group relative flex h-full w-full flex-col items-start rounded-3xl border p-6 text-left font-sans will-change-transform backdrop-blur-xl transition-colors duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 cursor-pointer ${
          selected
            ? 'border-indigo-400 bg-white/80 ring-2 ring-indigo-500/40 shadow-[0_24px_60px_-14px_rgba(79,70,229,0.38)]'
            : 'border-white/70 bg-white/60 shadow-[0_14px_40px_-14px_rgba(79,70,229,0.18)] hover:border-indigo-300/90'
        }`}
      >
        {/* Inner top highlight & cursor-following radial glare */}
        <span
          aria-hidden="true"
          style={{ transform: 'translateZ(0px)' }}
          className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl"
        >
          <span className="absolute inset-x-5 top-0 h-px bg-gradient-to-r from-transparent via-white to-transparent" />
          {!disableTilt && (
            <motion.span
              className="absolute inset-0 mix-blend-soft-light transition-opacity duration-200"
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
            style={{ transform: 'translateZ(55px)' }}
            className="absolute right-4 top-4 inline-flex h-6 w-6 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md"
            aria-label="Selected"
          >
            <Check size={13} strokeWidth={2.5} />
          </motion.span>
        )}

        {/* Glossy 3D icon tile at translateZ(70px) */}
        <motion.div
          style={{ transform: 'translateZ(70px)', transformStyle: 'preserve-3d' }}
          animate={
            hovered && !disableTilt
              ? { y: -4, rotateZ: -4 }
              : { y: 0, rotateZ: 0 }
          }
          transition={{ type: 'spring', stiffness: 320, damping: 18 }}
          className="relative"
        >
          <span
            aria-hidden="true"
            className={`absolute -bottom-2.5 inset-x-2 h-3.5 rounded-full blur-md opacity-60 transition-opacity duration-200 group-hover:opacity-90 ${theme.tileGlow}`}
          />
          <span
            className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.tileGradient} text-white shadow-[0_10px_24px_-6px_rgba(15,23,42,0.28),inset_0_1.5px_1px_rgba(255,255,255,0.65),inset_0_-2px_5px_rgba(0,0,0,0.2)] ring-1 ring-white/50`}
          >
            <Icon size={24} strokeWidth={1.85} />
          </span>
        </motion.div>

        {/* Title at translateZ(40px) */}
        <h3
          style={{ transform: 'translateZ(40px)' }}
          className="relative mt-5 text-[16px] font-bold tracking-tight text-slate-900"
        >
          {title}
        </h3>

        {/* Description at translateZ(25px) */}
        <p
          style={{ transform: 'translateZ(25px)' }}
          className="relative mt-1.5 flex-1 text-[13.5px] leading-relaxed text-slate-500"
        >
          {description}
        </p>

        <span
          style={{ transform: 'translateZ(25px)' }}
          className="relative mt-4 inline-flex items-center gap-1 text-[12.5px] font-semibold text-indigo-600 opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
        >
          {ctaLabel}
          <ArrowRight size={14} strokeWidth={2} />
        </span>
      </motion.button>
    </motion.div>
  );
}
