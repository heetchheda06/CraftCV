import { useState } from 'react';
import { Plus, Sparkles, Trash2, X } from 'lucide-react';
import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { SkillGroup } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';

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
      groups.map((g) => (g.id === id ? { ...g, ...patch } : g)),
    );
  };

  const removeGroup = (id: string) => {
    updateSectionData(
      'skills',
      groups.filter((g) => g.id !== id),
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
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">Group skills by area.</span>
        <Button variant="primary" size="sm" onClick={addGroup}>
          <Plus size={14} strokeWidth={1.5} />
          Add group
        </Button>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={16} strokeWidth={1.5} />}
          title="No skills added yet"
          description={`Examples: ${preset.placeholders.skillsItems}`}
          action={
            <Button variant="secondary" size="sm" onClick={addGroup}>
              <Plus size={14} strokeWidth={1.5} />
              Create skill group
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {groups.map((group) => (
            <div key={group.id} className="space-y-2.5 p-3.5 bg-canvas-surface">
              <div className="flex items-center gap-2">
                <Input
                  value={group.category}
                  onChange={(e) => updateGroup(group.id, { category: e.target.value })}
                  placeholder={preset.placeholders.skillsCategory}
                  className="font-medium"
                  wrapperClassName="flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeGroup(group.id)}
                  aria-label="Remove skill category"
                  className="ui-transition inline-flex h-9 w-9 items-center justify-center rounded-control text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>

              {group.items.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {group.items.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full border border-hairline bg-canvas-subtle px-2.5 py-0.5 text-[12px] font-medium text-ink-primary"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkillTag(group.id, skill)}
                        aria-label={`Remove ${skill}`}
                        className="rounded-full p-0.5 text-ink-muted hover:text-ink-primary cursor-pointer"
                      >
                        <X size={11} strokeWidth={1.5} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <Input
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
                  placeholder="Add skill or comma-separated list, then Enter"
                  wrapperClassName="flex-1"
                />
                <Button variant="secondary" size="md" onClick={() => addSkillTag(group.id)}>
                  Add
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
