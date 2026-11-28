import { Plus, Trash2, Users } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { ReferenceItem } from '../../../types/resume';

function makeId() {
  return `ref-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ReferencesForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.references;
  const onRequest = activeResume.data.referencesOnRequest;

  const addItem = () => {
    const newItem: ReferenceItem = {
      id: makeId(),
      name: '',
      titleAndOrg: '',
      relationship: '',
      contact: '',
    };
    updateSectionData('references', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<ReferenceItem>) => {
    updateSectionData(
      'references',
      items.map((r) => (r.id === id ? { ...r, ...patch } : r))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'references',
      items.filter((r) => r.id !== id)
    );
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
        <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200">
          <input
            type="checkbox"
            checked={onRequest}
            onChange={(e) => updateSectionData('referencesOnRequest', e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          Display “References available upon request”
        </label>

        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Reference
        </button>
      </div>

      {items.length === 0 && !onRequest ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <Users className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No named references added
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => updateItem(item.id, { name: e.target.value })}
                      placeholder="e.g., Dr. Eleanor Vance"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Title &amp; Organization
                    </label>
                    <input
                      type="text"
                      value={item.titleAndOrg}
                      onChange={(e) => updateItem(item.id, { titleAndOrg: e.target.value })}
                      placeholder="e.g., Director of Operations, Apex Co."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Relationship
                    </label>
                    <input
                      type="text"
                      value={item.relationship}
                      onChange={(e) => updateItem(item.id, { relationship: e.target.value })}
                      placeholder="e.g., Former Supervisor"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Email or Phone
                    </label>
                    <input
                      type="text"
                      value={item.contact}
                      onChange={(e) => updateItem(item.id, { contact: e.target.value })}
                      placeholder="e.g., e.vance@company.com"
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete reference"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
