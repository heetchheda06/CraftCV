import { useState } from 'react';
import { Plus, Sparkles, Trash2, X } from 'lucide-react';
import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { SkillGroup } from '../../../types/resume';

function makeId() {
  return `sk-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function SkillsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const preset = getDomainPreset(activeResume.domain);
  const groups = activeResume.data.skills;
  const [draftInputs, setDraftInputs] = useState<Record<string, string>>({});

  const addGroup = () => {
    const newGroup: SkillGroup = {
      id: makeId(),
      category: groups.length === 0 ? 'Core Skills' : 'Additional Skills',
      items: [],
    };
    updateSectionData('skills', [...groups, newGroup]);
  };

  const updateGroup = (id: string, patch: Partial<SkillGroup>) => {
    updateSectionData(
      'skills',
      groups.map((g) => (g.id === id ? { ...g, ...patch } : g))
    );
  };

  const removeGroup = (id: string) => {
    updateSectionData(
      'skills',
      groups.filter((g) => g.id !== id)
    );
  };

  const addSkillTag = (groupId: string) => {
    const raw = (draftInputs[groupId] ?? '').trim();
    if (!raw) return;
    const target = groups.find((g) => g.id === groupId);
    if (!target) return;

    const newTags = raw
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !target.items.includes(s));

    if (newTags.length > 0) {
      updateGroup(groupId, { items: [...target.items, ...newTags] });
    }
    setDraftInputs((prev) => ({ ...prev, [groupId]: '' }));
  };

  const removeSkillTag = (groupId: string, skill: string) => {
    const target = groups.find((g) => g.id === groupId);
    if (!target) return;
    updateGroup(groupId, { items: target.items.filter((s) => s !== skill) });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Organize skills into clear categories (e.g., Clinical Care, Studio Tools, Languages, Operations).
        </p>
        <button
          type="button"
          onClick={addGroup}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs ui-transition hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Skill Group
        </button>
      </div>

      {groups.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <Sparkles className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No skills added yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Suggested for {preset.shortName}: {preset.placeholders.skillsItems}
          </p>
          <button
            type="button"
            onClick={addGroup}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-600 hover:bg-indigo-50 dark:border-indigo-800 dark:bg-slate-800 dark:text-indigo-300"
          >
            <Plus className="h-3.5 w-3.5" />
            Create skill category
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {groups.map((group) => (
            <div
              key={group.id}
              className="rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={group.category}
                  onChange={(e) => updateGroup(group.id, { category: e.target.value })}
                  placeholder={preset.placeholders.skillsCategory}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-sm font-semibold text-slate-800 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => removeGroup(group.id)}
                  aria-label="Remove skill category"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {group.items.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 rounded-lg border border-indigo-200 bg-indigo-50/70 px-2.5 py-1 text-xs font-medium text-indigo-800 dark:border-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-200"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkillTag(group.id, skill)}
                      aria-label={`Remove ${skill}`}
                      className="rounded-full p-0.5 hover:bg-indigo-200/70 dark:hover:bg-indigo-800"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  value={draftInputs[group.id] ?? ''}
                  onChange={(e) =>
                    setDraftInputs((prev) => ({ ...prev, [group.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkillTag(group.id);
                    }
                  }}
                  placeholder="Type a skill (or comma-separated list) and press Enter"
                  className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
                <button
                  type="button"
                  onClick={() => addSkillTag(group.id)}
                  className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  Add
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
