import { useState } from 'react';
import { CheckCircle2, ChevronDown, Circle, ShieldCheck } from 'lucide-react';
import { COPY } from '../../content/copy';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { calculateResumeStrength } from '../../utils/strengthCalculator';
import type { SectionKey } from '../../types/resume';
import { Badge } from '../ui';

export function ResumeStrengthMeter() {
  const activeResume = useActiveResume();
  const setActiveStep = useResumeStore((s) => s.setActiveStep);
  const [open, setOpen] = useState(false);

  const strength = calculateResumeStrength(activeResume.data);

  const badgeTone =
    strength.score >= 85 ? 'teal' : strength.score >= 60 ? 'indigo' : 'amber';

  return (
    <div className="rounded-card border border-hairline bg-canvas-surface">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="ui-transition flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left cursor-pointer hover:bg-canvas-subtle/50 rounded-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30"
      >
        <div className="flex items-center gap-2">
          <ShieldCheck size={16} strokeWidth={1.5} className="text-accent" />
          <span className="text-[13px] font-medium text-ink-primary">{COPY.progress.title}</span>
          <Badge tone={badgeTone}>
            {strength.score}% · {strength.level}
          </Badge>
        </div>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={`ui-transition text-ink-muted ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="border-t border-hairline px-4 py-3">
          <div className="mb-2.5 h-1 w-full overflow-hidden rounded-full bg-hairline">
            <div
              className="ui-transition h-full rounded-full bg-accent"
              style={{ width: `${strength.score}%` }}
            />
          </div>
          <ul className="grid gap-1 sm:grid-cols-2">
            {strength.checks.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => {
                    if (item.targetSection) {
                      setActiveStep(item.targetSection as SectionKey);
                    }
                  }}
                  className="ui-transition flex w-full items-start gap-2 rounded-control px-1.5 py-1 text-left text-[12px] hover:bg-canvas-subtle cursor-pointer"
                  title={item.tip}
                >
                  {item.passed ? (
                    <CheckCircle2
                      size={14}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-teal-500"
                    />
                  ) : (
                    <Circle
                      size={14}
                      strokeWidth={1.5}
                      className="mt-0.5 shrink-0 text-ink-subtle"
                    />
                  )}
                  <span
                    className={
                      item.passed
                        ? 'text-ink-muted line-through'
                        : 'text-ink-primary'
                    }
                  >
                    {item.label}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
