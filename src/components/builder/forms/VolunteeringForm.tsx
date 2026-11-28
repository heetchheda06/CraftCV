import { HeartHandshake, Plus, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { VolunteeringItem } from '../../../types/resume';

function makeId() {
  return `vol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function VolunteeringForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.volunteering;

  const addItem = () => {
    const newItem: VolunteeringItem = {
      id: makeId(),
      role: '',
      organization: '',
      dateRange: '',
      description: '',
    };
    updateSectionData('volunteering', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<VolunteeringItem>) => {
    updateSectionData(
      'volunteering',
      items.map((v) => (v.id === id ? { ...v, ...patch } : v))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'volunteering',
      items.filter((v) => v.id !== id)
    );
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Community leadership, pro bono service, or nonprofit involvement
        </span>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Volunteering
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <HeartHandshake className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No volunteering entries yet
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
                      Role *
                    </label>
                    <input
                      type="text"
                      value={item.role}
                      onChange={(e) => updateItem(item.id, { role: e.target.value })}
                      placeholder="e.g., Volunteer Coordinator / Mentor"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Organization *
                    </label>
                    <input
                      type="text"
                      value={item.organization}
                      onChange={(e) => updateItem(item.id, { organization: e.target.value })}
                      placeholder="e.g., Habitat for Humanity"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Date Range
                    </label>
                    <input
                      type="text"
                      value={item.dateRange}
                      onChange={(e) => updateItem(item.id, { dateRange: e.target.value })}
                      placeholder="e.g., 2022 – Present"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Impact &amp; Activities
                    </label>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      placeholder="Describe your contribution and community impact..."
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete volunteering entry"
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
