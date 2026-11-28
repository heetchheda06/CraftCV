import { useState } from 'react';
import { Lightbulb, Sparkles, Check, ChevronDown, ChevronUp } from 'lucide-react';
import type { DomainPreset } from '../../../data/domains';

interface ActionVerbHelperProps {
  preset: DomainPreset;
  onInsertVerb?: (verb: string) => void;
}

export function ActionVerbHelper({ preset, onInsertVerb }: ActionVerbHelperProps) {
  const [expanded, setExpanded] = useState(true);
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
    <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/70 p-3.5 dark:border-indigo-900/60 dark:bg-indigo-950/30">
      <button
        type="button"
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between text-left"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-indigo-600 text-white">
            <Sparkles className="h-3.5 w-3.5" />
          </span>
          <span className="text-xs font-semibold text-slate-800 dark:text-slate-100">
            Smart Writing Tips &amp; Action Verbs ({preset.shortName})
          </span>
        </div>
        {expanded ? (
          <ChevronUp className="h-4 w-4 text-slate-500" />
        ) : (
          <ChevronDown className="h-4 w-4 text-slate-500" />
        )}
      </button>

      {expanded && (
        <div className="mt-3 space-y-3">
          <div>
            <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              {onInsertVerb ? 'Click a verb to start a bullet:' : 'Strong verbs for your field (click to copy):'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {preset.actionVerbs.map((verb) => (
                <button
                  key={verb}
                  type="button"
                  onClick={() => handleVerbClick(verb)}
                  className="inline-flex items-center gap-1 rounded-md border border-indigo-200 bg-white px-2 py-0.5 text-xs font-medium text-indigo-700 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-600 hover:text-white dark:border-indigo-800 dark:bg-slate-900 dark:text-indigo-300 dark:hover:bg-indigo-600 dark:hover:text-white"
                >
                  {copiedVerb === verb ? <Check className="h-3 w-3" /> : null}
                  {verb}
                </button>
              ))}
            </div>
          </div>

          <ul className="space-y-1 border-t border-indigo-200/70 pt-2.5 dark:border-indigo-900/50">
            {preset.bulletTips.map((tip, idx) => (
              <li
                key={idx}
                className="flex items-start gap-1.5 text-xs text-slate-600 dark:text-slate-300"
              >
                <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600 dark:text-teal-400" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
