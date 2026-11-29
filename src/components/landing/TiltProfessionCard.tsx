import { useCallback, useRef, useState, type MouseEvent } from 'react';
import { ArrowRight, type LucideIcon } from 'lucide-react';
import { COPY } from '../../content/copy';

interface TiltProfessionCardProps {
  name: string;
  tagline: string;
  icon: LucideIcon;
  onClick: () => void;
}

const MAX_TILT_DEG = 8;

export function TiltProfessionCard({
  name,
  tagline,
  icon: Icon,
  onClick,
}: TiltProfessionCardProps) {
  const cardRef = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50, active: false });

  const handleMouseMove = useCallback((e: MouseEvent<HTMLButtonElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const ry = (px - 0.5) * (MAX_TILT_DEG * 2);
    const rx = (0.5 - py) * (MAX_TILT_DEG * 2);

    setTilt({
      rx,
      ry,
      gx: px * 100,
      gy: py * 100,
      active: true,
    });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt((prev) => ({ ...prev, rx: 0, ry: 0, active: false }));
  }, []);

  return (
    <div style={{ perspective: '900px' }} className="h-full">
      <button
        ref={cardRef}
        type="button"
        onClick={onClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          transformStyle: 'preserve-3d',
          transform: tilt.active
            ? `rotateX(${tilt.rx.toFixed(2)}deg) rotateY(${tilt.ry.toFixed(2)}deg) translateY(-3px) scale3d(1.015, 1.015, 1.015)`
            : 'rotateX(0deg) rotateY(0deg) translateY(0px) scale3d(1, 1, 1)',
          transition: tilt.active
            ? 'transform 80ms ease-out, box-shadow 200ms ease-out, border-color 200ms ease-out'
            : 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 250ms ease-out, border-color 200ms ease-out',
        }}
        className="group relative flex h-full w-full flex-col items-start overflow-hidden rounded-card border border-hairline bg-canvas-surface p-4 text-left shadow-sm hover:border-accent/45 hover:shadow-[0_14px_30px_-10px_rgba(99,102,241,0.22)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 cursor-pointer"
      >
        {/* Dynamic 3D cursor spotlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-200"
          style={{
            opacity: tilt.active ? 1 : 0,
            background: `radial-gradient(240px circle at ${tilt.gx}% ${tilt.gy}%, rgba(99, 102, 241, 0.14), rgba(45, 212, 191, 0.06) 45%, transparent 75%)`,
          }}
        />

        {/* Subtle top edge highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent/40 to-transparent opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        />

        {/* Floating 3D icon layer */}
        <span
          style={{ transform: 'translateZ(26px)' }}
          className="relative flex h-9 w-9 items-center justify-center rounded-control border border-accent/15 bg-accent-tint text-accent shadow-xs transition-transform duration-200 group-hover:scale-105"
        >
          <Icon size={17} strokeWidth={1.5} />
        </span>

        {/* Floating 3D title */}
        <h3
          style={{ transform: 'translateZ(18px)' }}
          className="relative mt-3 font-display text-[14px] font-semibold text-ink-primary"
        >
          {name}
        </h3>

        {/* Floating 3D description */}
        <p
          style={{ transform: 'translateZ(12px)' }}
          className="relative mt-1 flex-1 text-[12px] leading-relaxed text-ink-secondary"
        >
          {tagline}
        </p>

        {/* Subtle hover CTA */}
        <span
          style={{ transform: 'translateZ(16px)' }}
          className="relative mt-3 inline-flex items-center gap-1 text-[11px] font-medium text-accent opacity-0 transition-all duration-200 group-hover:translate-x-0.5 group-hover:opacity-100"
        >
          {COPY.landing.fields.usePreset}
          <ArrowRight size={12} strokeWidth={1.75} />
        </span>
      </button>
    </div>
  );
}
