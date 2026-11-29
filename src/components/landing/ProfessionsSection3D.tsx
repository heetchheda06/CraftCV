import { useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Briefcase, Sparkles, type LucideIcon } from 'lucide-react';
import { DOMAIN_PRESETS } from '../../data/domains';
import type { DomainId } from '../../types/resume';
import { TiltCard3D, type TiltCard3DTheme } from './TiltCard3D';

const DOMAIN_THEMES: Record<string, TiltCard3DTheme> = {
  healthcare: {
    tileGradient: 'from-teal-400 to-emerald-600',
    tileGlow: 'bg-teal-500',
  },
  education: {
    tileGradient: 'from-amber-400 to-orange-500',
    tileGlow: 'bg-amber-500',
  },
  business: {
    tileGradient: 'from-emerald-400 to-teal-600',
    tileGlow: 'bg-emerald-500',
  },
  law: {
    tileGradient: 'from-slate-600 to-indigo-700',
    tileGlow: 'bg-indigo-600',
  },
  creative: {
    tileGradient: 'from-pink-400 to-rose-500',
    tileGlow: 'bg-pink-500',
  },
  trades: {
    tileGradient: 'from-orange-400 to-amber-600',
    tileGlow: 'bg-orange-500',
  },
  student: {
    tileGradient: 'from-violet-400 to-indigo-600',
    tileGlow: 'bg-violet-500',
  },
  technology: {
    tileGradient: 'from-blue-500 to-indigo-600',
    tileGlow: 'bg-blue-500',
  },
  government: {
    tileGradient: 'from-cyan-400 to-sky-600',
    tileGlow: 'bg-cyan-500',
  },
  freelance: {
    tileGradient: 'from-rose-400 to-pink-600',
    tileGlow: 'bg-rose-500',
  },
};

const DEFAULT_THEME: TiltCard3DTheme = {
  tileGradient: 'from-indigo-500 to-violet-600',
  tileGlow: 'bg-indigo-500',
};

interface ProfessionsSection3DProps {
  icons: Record<string, LucideIcon>;
  subtitle: string;
  ctaLabel: string;
  onSelectDomain: (domain: DomainId) => void;
}

export function ProfessionsSection3D({
  icons,
  subtitle,
  ctaLabel,
  onSelectDomain,
}: ProfessionsSection3DProps) {
  const prefersReduced = useReducedMotion();
  const [selectedId, setSelectedId] = useState<DomainId | null>(null);

  const rawOrbX = useMotionValue(0);
  const rawOrbY = useMotionValue(0);
  const orbX = useSpring(rawOrbX, { stiffness: 90, damping: 24 });
  const orbY = useSpring(rawOrbY, { stiffness: 90, damping: 24 });

  const rawOrb2X = useMotionValue(0);
  const rawOrb2Y = useMotionValue(0);
  const orb2X = useSpring(rawOrb2X, { stiffness: 70, damping: 24 });
  const orb2Y = useSpring(rawOrb2Y, { stiffness: 70, damping: 24 });

  const handleMouseMove = (e: MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    // Move orbs slightly opposite to mouse
    rawOrbX.set(-nx * 36);
    rawOrbY.set(-ny * 28);
    rawOrb2X.set(-nx * 22);
    rawOrb2Y.set(-ny * 18);
  };

  const handleMouseLeave = () => {
    rawOrbX.set(0);
    rawOrbY.set(0);
    rawOrb2X.set(0);
    rawOrb2Y.set(0);
  };

  const handleCardSelect = (domainId: DomainId) => {
    setSelectedId(domainId);
    window.setTimeout(() => {
      onSelectDomain(domainId);
    }, 180);
  };

  const domains = DOMAIN_PRESETS.filter((d) => d.id !== 'general');

  return (
    <section
      id="professions"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="professions-mesh relative overflow-hidden border-b border-hairline py-20"
    >
      {/* Subtle blurred floating orbs behind the grid */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <motion.div
          style={prefersReduced ? undefined : { x: orbX, y: orbY }}
          className="absolute -left-20 top-12 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/15"
        />
        <motion.div
          style={prefersReduced ? undefined : { x: orb2X, y: orb2Y }}
          className="absolute right-4 top-1/3 h-80 w-80 rounded-full bg-violet-400/20 blur-3xl dark:bg-violet-500/15"
        />
        <motion.div
          style={prefersReduced ? undefined : { x: orbX, y: orb2Y }}
          className="absolute bottom-4 left-1/3 h-64 w-64 rounded-full bg-sky-400/15 blur-3xl dark:bg-sky-500/10"
        />
      </div>

      <div className="relative mx-auto max-w-app px-5 sm:px-8">
        <div className="max-w-prose">
          <div className="inline-flex items-center gap-2">
            <h2 className="font-display text-page font-semibold text-ink-primary sm:text-page-lg">
              Tailored for your{' '}
              <span className="bg-gradient-to-r from-indigo-600 via-violet-600 to-sky-500 bg-clip-text text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-sky-400">
                career
              </span>
            </h2>
            <motion.span
              aria-hidden="true"
              animate={
                prefersReduced
                  ? undefined
                  : { rotate: [0, 12, -8, 0], scale: [1, 1.15, 1] }
              }
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
              className="inline-flex text-indigo-500"
            >
              <Sparkles size={18} strokeWidth={1.75} />
            </motion.span>
          </div>

          <p className="mt-1.5 text-body text-ink-secondary">{subtitle}</p>
        </div>

        <div className="perspective-1200 mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {domains.map((domain, idx) => {
            const Icon = icons[domain.iconName] ?? Briefcase;
            return (
              <TiltCard3D
                key={domain.id}
                index={idx}
                title={domain.name}
                description={domain.tagline}
                icon={Icon}
                theme={DOMAIN_THEMES[domain.id] ?? DEFAULT_THEME}
                selected={selectedId === domain.id}
                ctaLabel={ctaLabel}
                onSelect={() => handleCardSelect(domain.id)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
