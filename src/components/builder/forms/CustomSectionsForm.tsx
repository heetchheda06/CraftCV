import { Layers, Plus, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { CustomSection, CustomSectionEntry } from '../../../types/resume';

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function CustomSectionsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const sections = activeResume.data.customSections;

  const addSection = () => {
    const newSec: CustomSection = {
      id: makeId('csec'),
      sectionTitle: 'Additional Information',
      entries: [
        {
          id: makeId('cent'),
          title: '',
          subtitle: '',
          dateRange: '',
          description: '',
        },
      ],
    };
    updateSectionData('customSections', [...sections, newSec]);
  };

  const updateSectionTitle = (secId: string, title: string) => {
    updateSectionData(
      'customSections',
      sections.map((s) => (s.id === secId ? { ...s, sectionTitle: title } : s))
    );
  };

  const removeSection = (secId: string) => {
    updateSectionData(
      'customSections',
      sections.filter((s) => s.id !== secId)
    );
  };

  const addEntry = (secId: string) => {
    const newEntry: CustomSectionEntry = {
      id: makeId('cent'),
      title: '',
      subtitle: '',
      dateRange: '',
      description: '',
    };
    updateSectionData(
      'customSections',
      sections.map((s) => (s.id === secId ? { ...s, entries: [...s.entries, newEntry] } : s))
    );
  };

  const updateEntry = (secId: string, entryId: string, patch: Partial<CustomSectionEntry>) => {
    updateSectionData(
      'customSections',
      sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              entries: s.entries.map((e) => (e.id === entryId ? { ...e, ...patch } : e)),
            }
          : s
      )
    );
  };

  const removeEntry = (secId: string, entryId: string) => {
    updateSectionData(
      'customSections',
      sections.map((s) =>
        s.id === secId ? { ...s, entries: s.entries.filter((e) => e.id !== entryId) } : s
      )
    );
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Create sections like Clinical Rotations, Exhibitions, Grants, Speaking, or Patents
        </span>
        <button
          type="button"
          onClick={addSection}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          New Custom Section
        </button>
      </div>

      {sections.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <Layers className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No custom sections created
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tailor your resume or CV with any domain-specific heading and structured entries.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {sections.map((sec) => (
            <div
              key={sec.id}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <input
                  type="text"
                  value={sec.sectionTitle}
                  onChange={(e) => updateSectionTitle(sec.id, e.target.value)}
                  placeholder="Custom Section Heading (e.g., Clinical Rotations, Grants)"
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm font-semibold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => addEntry(sec.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Entry
                </button>
                <button
                  type="button"
                  onClick={() => removeSection(sec.id)}
                  aria-label="Delete custom section"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-3">
                {sec.entries.map((entry) => (
                  <div
                    key={entry.id}
                    className="grid gap-2.5 rounded-xl border border-slate-100 bg-slate-50/50 p-3 sm:grid-cols-2 dark:border-slate-800 dark:bg-slate-950/40"
                  >
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <input
                        type="text"
                        value={entry.title}
                        onChange={(e) => updateEntry(sec.id, entry.id, { title: e.target.value })}
                        placeholder="Entry Title *"
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() => removeEntry(sec.id, entry.id)}
                        aria-label="Remove entry"
                        className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={entry.subtitle}
                      onChange={(e) => updateEntry(sec.id, entry.id, { subtitle: e.target.value })}
                      placeholder="Organization / Subtitle"
                      className={inputClass}
                    />
                    <input
                      type="text"
                      value={entry.dateRange}
                      onChange={(e) => updateEntry(sec.id, entry.id, { dateRange: e.target.value })}
                      placeholder="Date / Year"
                      className={inputClass}
                    />
                    <textarea
                      rows={2}
                      value={entry.description}
                      onChange={(e) => updateEntry(sec.id, entry.id, { description: e.target.value })}
                      placeholder="Details or description..."
                      className={`${inputClass} sm:col-span-2`}
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
