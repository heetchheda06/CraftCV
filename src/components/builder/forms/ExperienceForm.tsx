import { useState } from 'react';
import { Briefcase, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { ExperienceItem } from '../../../types/resume';
import { ActionVerbHelper } from './ActionVerbHelper';

function makeId() {
  return `exp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ExperienceForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const preset = getDomainPreset(activeResume.domain);
  const items = activeResume.data.experience;
  const [expandedId, setExpandedId] = useState<string | null>(items[0]?.id ?? null);

  const addEntry = () => {
    const newItem: ExperienceItem = {
      id: makeId(),
      role: '',
      organization: '',
      location: '',
      startDate: '',
      endDate: '',
      isCurrent: false,
      bullets: [''],
    };
    updateSectionData('experience', [newItem, ...items]);
    setExpandedId(newItem.id);
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    updateSectionData(
      'experience',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'experience',
      items.filter((item) => item.id !== id)
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const copy = [...items];
    const [removed] = copy.splice(index, 1);
    copy.splice(nextIdx, 0, removed);
    updateSectionData('experience', copy);
  };

  const updateBullet = (itemId: string, bulletIdx: number, value: string) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    const nextBullets = [...target.bullets];
    nextBullets[bulletIdx] = value;
    updateItem(itemId, { bullets: nextBullets });
  };

  const addBullet = (itemId: string, initialText = '') => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    updateItem(itemId, { bullets: [...target.bullets, initialText] });
  };

  const removeBullet = (itemId: string, bulletIdx: number) => {
    const target = items.find((i) => i.id === itemId);
    if (!target) return;
    const nextBullets = target.bullets.filter((_, i) => i !== bulletIdx);
    updateItem(itemId, { bullets: nextBullets.length > 0 ? nextBullets : [''] });
  };

  const insertVerbIntoExpanded = (verb: string) => {
    if (!expandedId) return;
    const target = items.find((i) => i.id === expandedId);
    if (!target) return;
    const emptyIdx = target.bullets.findIndex((b) => b.trim() === '');
    if (emptyIdx !== -1) {
      updateBullet(expandedId, emptyIdx, `${verb} `);
    } else {
      addBullet(expandedId, `${verb} `);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-500';

  return (
    <div className="space-y-4">
      <ActionVerbHelper
        preset={preset}
        onInsertVerb={expandedId ? insertVerbIntoExpanded : undefined}
      />

      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {items.length} {items.length === 1 ? 'entry' : 'entries'} added (most recent first)
        </span>
        <button
          type="button"
          onClick={addEntry}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs ui-transition hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Experience
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <Briefcase className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No work experience added yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Include full-time roles, clinical rotations, internships, teaching, apprenticeships, or freelance practice.
          </p>
          <button
            type="button"
            onClick={addEntry}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Add your first role
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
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
                        {item.role || 'Untitled Role'}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                        {item.organization || 'Organization'}
                        {item.startDate ? ` · ${item.startDate}` : ''}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label="Move up"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-700"
                    >
                      <ChevronUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label="Move down"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/60 hover:text-slate-700 disabled:opacity-30 dark:hover:bg-slate-700"
                    >
                      <ChevronDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label="Delete experience"
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-3.5 p-4">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Job Title / Role *
                        </label>
                        <input
                          type="text"
                          value={item.role}
                          onChange={(e) => updateItem(item.id, { role: e.target.value })}
                          placeholder={preset.placeholders.experienceRole}
                          className={inputClass}
                        />
                        {!item.role.trim() && (
                          <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                            Enter a job title or role name
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Organization / Employer *
                        </label>
                        <input
                          type="text"
                          value={item.organization}
                          onChange={(e) => updateItem(item.id, { organization: e.target.value })}
                          placeholder={preset.placeholders.experienceOrg}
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
                          placeholder="e.g., Boston, MA or Remote"
                          className={inputClass}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Start (YYYY-MM)
                          </label>
                          <input
                            type="text"
                            value={item.startDate}
                            onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                            placeholder="2022-05"
                            className={inputClass}
                          />
                        </div>
                        <div>
                          <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                            End (YYYY-MM)
                          </label>
                          <input
                            type="text"
                            disabled={item.isCurrent}
                            value={item.isCurrent ? '' : item.endDate}
                            onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                            placeholder={item.isCurrent ? 'Present' : '2024-08'}
                            className={`${inputClass} disabled:bg-slate-100 disabled:text-slate-400 dark:disabled:bg-slate-800`}
                          />
                        </div>
                      </div>
                    </div>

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
                      I currently work here
                    </label>

                    <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                          Key Achievements &amp; Responsibilities
                        </span>
                        <button
                          type="button"
                          onClick={() => addBullet(item.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
                        >
                          <Plus className="h-3.5 w-3.5" />
                          Add bullet
                        </button>
                      </div>

                      {item.bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2">
                          <span className="mt-2.5 text-xs font-bold text-slate-400">•</span>
                          <div className="flex-1">
                            <textarea
                              rows={2}
                              value={bullet}
                              onChange={(e) => updateBullet(item.id, bIdx, e.target.value)}
                              placeholder={preset.placeholders.experienceBullet}
                              className={`${inputClass} resize-y text-xs leading-relaxed`}
                            />
                            <div className="mt-0.5 flex justify-end">
                              <span className="text-[10px] text-slate-400">
                                {bullet.length} chars {bullet.length > 180 ? '(keep concise if 1-page)' : ''}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeBullet(item.id, bIdx)}
                            aria-label="Remove bullet"
                            className="mt-2 rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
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
