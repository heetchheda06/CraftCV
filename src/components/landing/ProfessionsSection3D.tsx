import { useState, type MouseEvent } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { Briefcase, type LucideIcon } from 'lucide-react';
import { DOMAIN_PRESETS } from '../../data/domains';
import type { DomainId } from '../../types/resume';
import { TiltCard3D, type TiltCard3DTheme } from './TiltCard3D';

const DOMAIN_THEMES: Record<string, TiltCard3DTheme> = {
  healthcare: {
    tileGradient: 'from-teal-400 to-emerald-500',
    tileGlow: 'bg-teal-500',
  },
  education: {
    tileGradient: 'from-amber-400 to-orange-500',
    tileGlow: 'bg-amber-500',
  },
  business: {
    tileGradient: 'from-emerald-400 to-green-600',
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
    tileGradient: 'from-orange-400 to-red-500',
    tileGlow: 'bg-orange-500',
  },
  student: {
    tileGradient: 'from-violet-500 to-purple-600',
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
    tileGradient: 'from-rose-400 to-fuchsia-600',
    tileGlow: 'bg-fuchsia-500',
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
    rawOrbX.set(-nx * 40);
    rawOrbY.set(-ny * 30);
    rawOrb2X.set(-nx * 24);
    rawOrb2Y.set(-ny * 20);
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
    <section id="professions" className="border-b border-hairline px-3 py-14 sm:px-6 sm:py-20">
      <div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative mx-auto max-w-app overflow-hidden rounded-[2rem] border border-indigo-100/80 bg-gradient-to-br from-indigo-50 via-white to-violet-100 px-5 py-14 shadow-[0_20px_60px_-24px_rgba(79,70,229,0.2)] sm:px-10 sm:py-16"
      >
        {/* 3 large blurred floating orbs behind the glass grid */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <motion.div
            style={prefersReduced ? undefined : { x: orbX, y: orbY }}
            animate={
              prefersReduced
                ? undefined
                : { scale: [1, 1.08, 1], opacity: [0.3, 0.36, 0.3] }
            }
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -left-24 -top-16 h-96 w-96 rounded-full bg-indigo-400/30 blur-3xl"
          />
          <motion.div
            style={prefersReduced ? undefined : { x: orb2X, y: orb2Y }}
            animate={
              prefersReduced
                ? undefined
                : { scale: [1, 1.1, 1], opacity: [0.28, 0.35, 0.28] }
            }
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
            className="absolute -right-20 top-1/4 h-[26rem] w-[26rem] rounded-full bg-fuchsia-400/30 blur-3xl"
          />
          <motion.div
            style={prefersReduced ? undefined : { x: orbX, y: orb2Y }}
            animate={
              prefersReduced
                ? undefined
                : { scale: [1, 1.06, 1], opacity: [0.28, 0.34, 0.28] }
            }
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            className="absolute -bottom-24 left-1/3 h-80 w-80 rounded-full bg-sky-400/30 blur-3xl"
          />
        </div>

        <div className="relative">
          <div className="max-w-prose">
            <h2 className="font-sans text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Tailored for your{' '}
              <span className="bg-gradient-to-r from-indigo-600 to-fuchsia-600 bg-clip-text text-transparent">
                career
              </span>{' '}
              <span aria-hidden="true">✨</span>
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">{subtitle}</p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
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
      </div>
    </section>
  );
}
