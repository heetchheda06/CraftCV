import { useState } from 'react';
import { Coffee, X } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';

export function HobbiesForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const hobbies = activeResume.data.hobbies;
  const [draft, setDraft] = useState('');

  const addHobby = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const newItems = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !hobbies.includes(s));
    if (newItems.length > 0) {
      updateSectionData('hobbies', [...hobbies, ...newItems]);
    }
    setDraft('');
  };

  const removeHobby = (item: string) => {
    updateSectionData(
      'hobbies',
      hobbies.filter((h) => h !== item)
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addHobby();
            }
          }}
          placeholder="Add an interest (e.g., Marathon Running, Community Theater, Ceramics) and press Enter"
          className="flex-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
        />
        <button
          type="button"
          onClick={addHobby}
          className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          Add
        </button>
      </div>

      {hobbies.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <Coffee className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No interests or hobbies added
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Great conversation starters for entry-level, creative, or international CVs.
          </p>
        </div>
      ) : (
        <div className="flex flex-wrap gap-2">
          {hobbies.map((hobby) => (
            <span
              key={hobby}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 shadow-2xs dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              {hobby}
              <button
                type="button"
                onClick={() => removeHobby(hobby)}
                aria-label={`Remove ${hobby}`}
                className="rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
