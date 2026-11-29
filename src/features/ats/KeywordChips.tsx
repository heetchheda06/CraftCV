import { useState } from 'react';
import { Check, Plus, XCircle } from 'lucide-react';
import { COPY } from '../../content/copy';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { KeywordMatchItem } from './types';

interface KeywordChipsProps {
  matched: KeywordMatchItem[];
  missing: KeywordMatchItem[];
}

export function KeywordChips({ matched, missing }: KeywordChipsProps) {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);

  const [pendingKeyword, setPendingKeyword] = useState<string | null>(null);
  const [addedTerms, setAddedTerms] = useState<Set<string>>(new Set());

  const handleConfirmAdd = (
    term: string,
    target: 'skills' | 'summary' | 'experience'
  ) => {
    const formatted =
      term.length <= 4 && term === term.toLowerCase()
        ? term.toUpperCase()
        : term.replace(/\b\w/g, (c) => c.toUpperCase());

    if (target === 'skills') {
      const currentSkills = activeResume.data.skills;
      const alreadyExists = currentSkills.some((g) =>
        g.items.some((i) => i.toLowerCase() === term.toLowerCase())
      );
      if (!alreadyExists) {
        if (currentSkills.length === 0) {
          updateSectionData('skills', [
            {
              id: `sk-${Date.now().toString(36)}`,
              category: 'Core Competencies',
              items: [formatted],
            },
          ]);
        } else {
          updateSectionData(
            'skills',
            currentSkills.map((grp, idx) =>
              idx === 0 ? { ...grp, items: [...grp.items, formatted] } : grp
            )
          );
        }
      }
    } else if (target === 'summary') {
      const current = activeResume.data.summary.trim();
      const addition = current
        ? `${current}${current.endsWith('.') ? '' : '.'} Experienced in ${term}.`
        : `Professional skilled in ${term}.`;
      updateSectionData('summary', addition);
    } else if (target === 'experience') {
      const exp = activeResume.data.experience;
      if (exp.length > 0) {
        const first = exp[0];
        const updatedBullets = [
          ...first.bullets.filter((b) => b.trim().length > 0),
          `Applied ${term} across daily workflows to improve team outcomes.`,
        ];
        updateSectionData(
          'experience',
          exp.map((item, idx) => (idx === 0 ? { ...item, bullets: updatedBullets } : item))
        );
      }
    }

    setAddedTerms((prev) => new Set(prev).add(term));
    setPendingKeyword(null);
  };

  return (
    <div className="space-y-4">
      {/* Matched Words */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-teal-700 dark:text-teal-300">
            {COPY.jobReady.keywordChips.matchedTitle(matched.length)}
          </span>
        </div>
        {matched.length === 0 ? (
          <p className="text-xs text-ink-muted">
            {COPY.jobReady.keywordChips.matchedEmpty}
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {matched.map((item) => (
              <span
                key={item.term}
                className="inline-flex items-center gap-1 rounded-control border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200"
              >
                <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                {item.term}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Missing Words */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-rose-700 dark:text-rose-300">
            {COPY.jobReady.keywordChips.missingTitle(missing.length)}
          </span>
          <span className="text-[11px] text-ink-muted">{COPY.jobReady.keywordChips.missingHint}</span>
        </div>

        {missing.length === 0 ? (
          <p className="text-xs text-teal-700 dark:text-teal-300">
            {COPY.jobReady.keywordChips.missingEmpty}
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {missing.map((item) => {
              const isAdded = addedTerms.has(item.term);
              const isChoosing = pendingKeyword === item.term;
              return (
                <button
                  key={item.term}
                  type="button"
                  onClick={() => setPendingKeyword(isChoosing ? null : item.term)}
                  className={`ui-transition inline-flex items-center gap-1 rounded-control border px-2.5 py-1 text-xs font-medium cursor-pointer ${
                    isAdded
                      ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                      : isChoosing
                        ? 'border-accent bg-accent-tint text-accent ring-1 ring-accent'
                        : 'border-rose-200 bg-rose-50/80 text-rose-800 hover:border-rose-400 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200'
                  }`}
                >
                  {isAdded ? (
                    <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-3 w-3 shrink-0" aria-hidden="true" />
                  )}
                  <span>{item.term}</span>
                  {!isAdded && <Plus className="h-3 w-3 opacity-70" aria-hidden="true" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Confirmation Picker */}
        {pendingKeyword && (
          <div className="mt-3 rounded-card border border-hairline bg-accent-tint p-3">
            <p className="text-xs font-medium text-ink-primary">
              {COPY.jobReady.keywordChips.pickerTitle(pendingKeyword)}
            </p>
            <p className="mt-0.5 text-[11px] text-ink-secondary">
              {COPY.jobReady.keywordChips.pickerNote}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleConfirmAdd(pendingKeyword, 'skills')}
                className="ui-transition rounded-control bg-accent px-2.5 py-1.5 text-xs font-medium text-white hover:bg-accent-hover cursor-pointer"
              >
                {COPY.jobReady.keywordChips.addSkills}
              </button>
              <button
                type="button"
                onClick={() => handleConfirmAdd(pendingKeyword, 'summary')}
                className="ui-transition rounded-control border border-hairline bg-canvas-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
              >
                {COPY.jobReady.keywordChips.addSummary}
              </button>
              {activeResume.data.experience.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleConfirmAdd(pendingKeyword, 'experience')}
                  className="ui-transition rounded-control border border-hairline bg-canvas-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
                >
                  {COPY.jobReady.keywordChips.addExperience}
                </button>
              )}
              <button
                type="button"
                onClick={() => setPendingKeyword(null)}
                className="ml-auto text-xs font-medium text-ink-muted hover:text-ink-primary cursor-pointer"
              >
                {COPY.common.cancel}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
