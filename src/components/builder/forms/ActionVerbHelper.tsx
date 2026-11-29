import { useState } from 'react';
import { Check, ChevronDown, Lightbulb, Sparkles } from 'lucide-react';
import { COPY } from '../../../content/copy';
import type { DomainPreset } from '../../../data/domains';

interface ActionVerbHelperProps {
  preset: DomainPreset;
  onInsertVerb?: (verb: string) => void;
}

export function ActionVerbHelper({ preset, onInsertVerb }: ActionVerbHelperProps) {
  const [expanded, setExpanded] = useState(false);
  const [copiedVerb, setCopiedVerb] = useState<string | null>(null);

  const handleVerbClick = (verb: string) => {
    if (onInsertVerb) {
      onInsertVerb(verb);
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(`${verb} `).catch(() => {});
    }
    setCopiedVerb(verb);
    setTimeout(() => setCopiedVerb(null), 1200);
  };

  return (
    <div className="rounded-control border border-hairline bg-canvas-subtle/50 px-3 py-2">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between text-left cursor-pointer"
        aria-expanded={expanded}
      >
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-ink-secondary">
          <Sparkles size={13} strokeWidth={1.5} className="text-accent" />
          {COPY.forms.actionVerbs.title(preset.shortName)}
        </span>
        <ChevronDown
          size={14}
          strokeWidth={1.5}
          className={`ui-transition text-ink-muted ${expanded ? 'rotate-180' : ''}`}
        />
      </button>

      {expanded && (
        <div className="mt-2.5 space-y-2.5 border-t border-hairline pt-2.5">
          <div className="flex flex-wrap gap-1.5">
            {preset.actionVerbs.map((verb) => (
              <button
                key={verb}
                type="button"
                onClick={() => handleVerbClick(verb)}
                className="ui-transition inline-flex items-center gap-1 rounded-full border border-hairline bg-canvas-surface px-2 py-0.5 text-[12px] text-ink-secondary hover:border-accent hover:text-accent cursor-pointer"
              >
                {copiedVerb === verb && <Check size={11} strokeWidth={1.75} className="text-teal-500" />}
                {verb}
              </button>
            ))}
          </div>

          <ul className="space-y-1">
            {preset.bulletTips.map((tip, idx) => (
              <li key={idx} className="flex items-start gap-1.5 text-[12px] text-ink-muted">
                <Lightbulb size={13} strokeWidth={1.5} className="mt-0.5 shrink-0 text-teal-500" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
