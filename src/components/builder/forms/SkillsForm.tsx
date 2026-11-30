import { useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Sparkles, Trash2, X } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { getDomainPreset } from '../../../data/domains';
import { SuggestInput } from '../../../features/suggest/SuggestInput';
import {
  getSuggestedSkillsForTitles,
  recordSuggestionUsage,
} from '../../../features/suggest/useSuggestions';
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
      category: groups.length === 0 ? COPY.forms.skills.defaultCategory : COPY.forms.skills.extraCategory,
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

  const moveGroup = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= groups.length) return;
    const next = [...groups];
    const [moved] = next.splice(index, 1);
    next.splice(nextIdx, 0, moved);
    updateSectionData('skills', next);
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
        <span className="text-[12px] text-ink-muted">{COPY.forms.skills.subtitle}</span>
        <Button variant="primary" size="sm" onClick={addGroup}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.skills.addButton}
        </Button>
      </div>

      {groups.length === 0 ? (
        <EmptyState
          icon={<Sparkles size={16} strokeWidth={1.5} />}
          title={COPY.forms.skills.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addGroup}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.skills.emptyAction}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {groups.map((group, idx) => (
            <div key={group.id} className="space-y-2.5 p-3.5 bg-canvas-surface">
              <div className="flex items-center gap-2">
                <Input
                  value={group.category}
                  onChange={(e) => updateGroup(group.id, { category: e.target.value })}
                  placeholder={preset.placeholders.skillsCategory}
                  className="font-medium"
                  wrapperClassName="flex-1"
                />
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveGroup(idx, -1)}
                    aria-label="Move group up"
                    className="rounded p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp size={14} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === groups.length - 1}
                    onClick={() => moveGroup(idx, 1)}
                    aria-label="Move group down"
                    className="rounded p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown size={14} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeGroup(group.id)}
                    aria-label={COPY.forms.skills.removeGroupAria}
                    className="ui-transition rounded p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </div>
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
                        aria-label={COPY.forms.skills.removeSkillAria(skill)}
                        className="rounded-full p-0.5 text-ink-muted hover:text-ink-primary cursor-pointer"
                      >
                        <X size={11} strokeWidth={1.5} />
                      </button>
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-2">
                <SuggestInput
                  value={draftInputs[group.id] ?? ''}
                  onChangeValue={(val) =>
                    setDraftInputs((prev) => ({ ...prev, [group.id]: val }))
                  }
                  onSelectSuggestion={(val) => {
                    if (!group.items.includes(val)) {
                      updateGroup(group.id, { items: [...group.items, val] });
                    }
                    setDraftInputs((prev) => ({ ...prev, [group.id]: '' }));
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addSkillTag(group.id);
                    }
                  }}
                  category="skill"
                  domain={activeResume.domain}
                  placeholder={COPY.forms.skills.inputPlaceholder}
                  wrapperClassName="flex-1"
                />
                <Button variant="secondary" size="md" onClick={() => addSkillTag(group.id)}>
                  {COPY.common.add}
                </Button>
              </div>

              {(() => {
                const titles = [
                  activeResume.data.personalInfo.headline,
                  ...activeResume.data.experience.map((e) => e.role),
                ].filter(Boolean);
                const allExisting = groups.flatMap((g) => g.items);
                const chips = getSuggestedSkillsForTitles(
                  titles,
                  activeResume.domain,
                  allExisting
                );
                if (chips.length === 0) return null;
                return (
                  <div className="space-y-1.5 pt-1">
                    <span className="block text-[11px] font-medium text-ink-muted">
                      {COPY.suggest.suggestedForYou}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {chips.map((chip) => (
                        <button
                          key={chip}
                          type="button"
                          onClick={() => {
                            recordSuggestionUsage('skill', chip);
                            updateGroup(group.id, { items: [...group.items, chip] });
                          }}
                          className="ui-transition inline-flex items-center gap-1 rounded-full border border-dashed border-hairline-strong bg-canvas-subtle/60 px-2.5 py-0.5 text-[11px] text-ink-secondary hover:border-accent hover:text-accent cursor-pointer"
                        >
                          <Plus size={11} strokeWidth={1.5} />
                          {chip}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
