import { useState } from 'react';
import { ChevronDown, ChevronUp, GraduationCap, Plus, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { EducationItem } from '../../../types/resume';

function makeId() {
  return `edu-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function EducationForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.education;
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);

  const addEntry = () => {
    const newItem: EducationItem = {
      id: makeId(),
      degree: '',
      institution: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      gpaOrHonors: '',
      details: '',
    };
    updateSectionData('education', [newItem, ...items]);
    setExpandedId(newItem.id);
  };

  const updateItem = (id: string, patch: Partial<EducationItem>) => {
    updateSectionData(
      'education',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'education',
      items.filter((item) => item.id !== id)
    );
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Degrees, diplomas, apprenticeships, or training programs
        </span>
        <button
          type="button"
          onClick={addEntry}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs ui-transition hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Education
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <GraduationCap className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No education entries yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add college degrees, trade apprenticeships, vocational certificates, or high school diplomas.
          </p>
          <button
            type="button"
            onClick={addEntry}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Add education
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const isOpen = expandedId === item.id;
            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between gap-2 bg-slate-50/80 px-4 py-3 dark:bg-slate-800/60">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    className="flex flex-1 items-center gap-2 text-left"
                  >
                    {isOpen ? (
                      <ChevronUp className="h-4 w-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="h-4 w-4 text-slate-400" />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                        {item.degree || 'Untitled Degree / Qualification'}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.institution || 'Institution'}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Delete education"
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                {isOpen && (
                  <div className="grid gap-3 p-4 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Degree, Diploma, or Qualification *
                      </label>
                      <input
                        type="text"
                        value={item.degree}
                        onChange={(e) => updateItem(item.id, { degree: e.target.value })}
                        placeholder="e.g., Bachelor of Science in Nursing (BSN)"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Institution / School *
                      </label>
                      <input
                        type="text"
                        value={item.institution}
                        onChange={(e) => updateItem(item.id, { institution: e.target.value })}
                        placeholder="e.g., University of Michigan"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Location
                      </label>
                      <input
                        type="text"
                        value={item.location}
                        onChange={(e) => updateItem(item.id, { location: e.target.value })}
                        placeholder="e.g., Ann Arbor, MI"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Start (YYYY-MM)
                      </label>
                      <input
                        type="text"
                        value={item.startDate}
                        onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                        placeholder="2020-09"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Graduation / End (YYYY-MM)
                      </label>
                      <input
                        type="text"
                        disabled={item.isCurrent}
                        value={item.isCurrent ? '' : item.endDate}
                        onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                        placeholder={item.isCurrent ? 'In Progress' : '2024-05'}
                        className={`${inputClass} disabled:bg-slate-100 dark:disabled:bg-slate-800`}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
                        <input
                          type="checkbox"
                          checked={item.isCurrent}
                          onChange={(e) =>
                            updateItem(item.id, {
                              isCurrent: e.target.checked,
                              endDate: e.target.checked ? '' : item.endDate,
                            })
                          }
                          className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        Currently enrolled / Expected graduation
                      </label>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        GPA, Honors, or Distinction
                      </label>
                      <input
                        type="text"
                        value={item.gpaOrHonors}
                        onChange={(e) => updateItem(item.id, { gpaOrHonors: e.target.value })}
                        placeholder="e.g., Magna Cum Laude (GPA 3.85)"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        Thesis, Coursework, or Activities
                      </label>
                      <input
                        type="text"
                        value={item.details}
                        onChange={(e) => updateItem(item.id, { details: e.target.value })}
                        placeholder="e.g., Relevant coursework or dissertation title"
                        className={inputClass}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
