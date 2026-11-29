import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { BUILDER_TOKENS } from './builderTokens';

export function GlassCard({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`${BUILDER_TOKENS.glassCard} ${className}`}>{children}</div>;
}

export function GradientIconTile({
  icon: Icon,
  gradient = 'from-indigo-500 to-violet-600',
  glow = 'bg-indigo-500',
  size = 'md',
}: {
  icon: LucideIcon;
  gradient?: string;
  glow?: string;
  size?: 'sm' | 'md';
}) {
  const dim = size === 'sm' ? 'h-8 w-8 rounded-xl' : 'h-10 w-10 rounded-2xl';
  const iconSize = size === 'sm' ? 15 : 18;
  return (
    <span className="relative inline-flex shrink-0">
      <span
        aria-hidden="true"
        className={`absolute -bottom-1 inset-x-1 h-2 rounded-full blur-sm opacity-45 ${glow}`}
      />
      <span
        className={`relative flex ${dim} items-center justify-center bg-gradient-to-br ${gradient} text-white shadow-[0_6px_16px_-4px_rgba(79,70,229,0.4),inset_0_1px_1px_rgba(255,255,255,0.55)] ring-1 ring-white/40`}
      >
        <Icon size={iconSize} strokeWidth={1.85} />
      </span>
    </span>
  );
}

export function GradientHeading({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span className={`${BUILDER_TOKENS.gradientText} ${className}`}>{children}</span>
  );
}

export function SectionShell({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative rounded-[1.5rem] border border-indigo-100/70 bg-gradient-to-br from-indigo-50/50 via-white/80 to-violet-50/50 p-4 dark:border-white/10 dark:from-slate-900/70 dark:via-indigo-950/30 dark:to-slate-900/70 ${className}`}
    >
      {children}
    </div>
  );
}
