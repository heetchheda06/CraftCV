import { Languages, Plus, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { LanguageItem } from '../../../types/resume';

function makeId() {
  return `lang-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const PROFICIENCY_LEVELS: LanguageItem['proficiency'][] = [
  'Native / Bilingual',
  'Fluent',
  'Professional Working',
  'Intermediate',
  'Elementary',
];

export function LanguagesForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.languages;

  const addItem = () => {
    const newItem: LanguageItem = {
      id: makeId(),
      language: '',
      proficiency: 'Professional Working',
    };
    updateSectionData('languages', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<LanguageItem>) => {
    updateSectionData(
      'languages',
      items.map((l) => (l.id === id ? { ...l, ...patch } : l))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'languages',
      items.filter((l) => l.id !== id)
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Spoken and written languages with proficiency level
        </span>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Language
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <Languages className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No languages listed
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900"
            >
              <input
                type="text"
                value={item.language}
                onChange={(e) => updateItem(item.id, { language: e.target.value })}
                placeholder="e.g., Spanish"
                className="min-w-[160px] flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
              <select
                value={item.proficiency}
                onChange={(e) =>
                  updateItem(item.id, {
                    proficiency: e.target.value as LanguageItem['proficiency'],
                  })
                }
                aria-label="Language proficiency"
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                aria-label="Remove language"
                className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
