import { useState } from 'react';
import { Check, Plus, XCircle } from 'lucide-react';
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
      {/* Matched Keywords */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-teal-700 dark:text-teal-300">
            Matched Keywords ({matched.length})
          </span>
        </div>
        {matched.length === 0 ? (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            No extracted job keywords matched yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {matched.map((item) => (
              <span
                key={item.term}
                className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-200"
              >
                <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                {item.term}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Missing Keywords */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-rose-700 dark:text-rose-300">
            Missing Keywords ({missing.length})
          </span>
          <span className="text-[11px] text-slate-400">Click to add to resume</span>
        </div>

        {missing.length === 0 ? (
          <p className="text-xs text-teal-700 dark:text-teal-300">
            Great coverage — all top extracted keywords are present!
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
                  className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                    isAdded
                      ? 'border-teal-300 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300'
                      : isChoosing
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-800 ring-1 ring-indigo-500 dark:bg-indigo-950/60 dark:text-indigo-200'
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
          <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50/80 p-3 dark:border-indigo-800 dark:bg-indigo-950/40">
            <p className="text-xs font-semibold text-indigo-950 dark:text-indigo-100">
              Add “{pendingKeyword}” to which section?
            </p>
            <p className="mt-0.5 text-[11px] text-indigo-700/80 dark:text-indigo-300">
              Only add keywords that genuinely reflect your real skills or experience.
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleConfirmAdd(pendingKeyword, 'skills')}
                className="rounded-lg bg-indigo-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                Add to Skills
              </button>
              <button
                type="button"
                onClick={() => handleConfirmAdd(pendingKeyword, 'summary')}
                className="rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
              >
                Add to Summary
              </button>
              {activeResume.data.experience.length > 0 && (
                <button
                  type="button"
                  onClick={() => handleConfirmAdd(pendingKeyword, 'experience')}
                  className="rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-indigo-700 dark:bg-slate-900 dark:text-indigo-300"
                >
                  Add Experience Bullet
                </button>
              )}
              <button
                type="button"
                onClick={() => setPendingKeyword(null)}
                className="ml-auto text-xs font-medium text-slate-500 hover:text-slate-700 dark:text-slate-400"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
