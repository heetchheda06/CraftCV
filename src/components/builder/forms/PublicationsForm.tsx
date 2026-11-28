import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { PublicationItem } from '../../../types/resume';

function makeId() {
  return `pub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function PublicationsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.publications;

  const addItem = () => {
    const newItem: PublicationItem = {
      id: makeId(),
      title: '',
      authors: '',
      venue: '',
      year: '',
      linkOrDoi: '',
      summary: '',
    };
    updateSectionData('publications', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<PublicationItem>) => {
    updateSectionData(
      'publications',
      items.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'publications',
      items.filter((p) => p.id !== id)
    );
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500 dark:text-slate-400">
          Peer-reviewed papers, books, policy briefs, clinical studies, or conference talks
        </span>
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Publication
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No publications or research entries yet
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
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Title *
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      placeholder="e.g., Nurse-Driven Early Mobility Protocols in ICU Recovery"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Authors
                    </label>
                    <input
                      type="text"
                      value={item.authors}
                      onChange={(e) => updateItem(item.id, { authors: e.target.value })}
                      placeholder="e.g., Mercer, J., & Okafor, C."
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Year
                    </label>
                    <input
                      type="text"
                      value={item.year}
                      onChange={(e) => updateItem(item.id, { year: e.target.value })}
                      placeholder="2024"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Journal / Publisher / Conference
                    </label>
                    <input
                      type="text"
                      value={item.venue}
                      onChange={(e) => updateItem(item.id, { venue: e.target.value })}
                      placeholder="e.g., Oxford University Press"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      DOI / ISBN / Link
                    </label>
                    <input
                      type="text"
                      value={item.linkOrDoi}
                      onChange={(e) => updateItem(item.id, { linkOrDoi: e.target.value })}
                      placeholder="e.g., doi:10.1016/..."
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Brief Note (Optional)
                    </label>
                    <input
                      type="text"
                      value={item.summary}
                      onChange={(e) => updateItem(item.id, { summary: e.target.value })}
                      placeholder="Key finding or recognition..."
                      className={inputClass}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete publication"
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
