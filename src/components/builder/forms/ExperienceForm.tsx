import { useState } from 'react';
import { Briefcase, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { getDomainPreset } from '../../../data/domains';
import { HelpMeWriteButton } from '../../../features/ai/bulletTools';
import { SuggestInput } from '../../../features/suggest/SuggestInput';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { ExperienceItem } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';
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
      link: '',
    };
    updateSectionData('experience', [newItem, ...items]);
    setExpandedId(newItem.id);
  };

  const updateItem = (id: string, patch: Partial<ExperienceItem>) => {
    updateSectionData(
      'experience',
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'experience',
      items.filter((item) => item.id !== id),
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

  return (
    <div className="space-y-3">
      <ActionVerbHelper
        preset={preset}
        onInsertVerb={expandedId ? insertVerbIntoExpanded : undefined}
      />

      <div className="flex items-center justify-between">
        <span className="text-[12px] text-ink-muted">
          {COPY.forms.experience.countLabel(items.length)}
        </span>
        <Button variant="primary" size="sm" onClick={addEntry}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.experience.addButton}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Briefcase size={16} strokeWidth={1.5} />}
          title={COPY.forms.experience.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addEntry}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.experience.emptyAction}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item, idx) => {
            const isOpen = expandedId === item.id;
            return (
              <div key={item.id}>
                <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-canvas-subtle/35">
                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : item.id)}
                    className="flex flex-1 items-center gap-2 text-left min-w-0 cursor-pointer"
                  >
                    <ChevronDown
                      size={15}
                      strokeWidth={1.5}
                      className={`ui-transition shrink-0 text-ink-muted ${isOpen ? 'rotate-180' : ''}`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-[13px] font-medium text-ink-primary">
                        {item.role || COPY.forms.experience.untitled}
                      </p>
                      <p className="truncate text-[12px] text-ink-muted">
                        {item.organization || COPY.forms.experience.organizationFallback}
                        {item.startDate ? ` · ${item.startDate}` : ''}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label={COPY.forms.experience.moveUpAria}
                      className="rounded p-1 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronUp size={14} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label={COPY.forms.experience.moveDownAria}
                      className="rounded p-1 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronDown size={14} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={COPY.forms.experience.deleteAria}
                      className="rounded p-1 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="space-y-3 p-3.5 bg-canvas-surface">
                    <div className="grid gap-3 sm:grid-cols-2">
                      <SuggestInput
                        label={`${COPY.forms.experience.roleLabel} *`}
                        value={item.role}
                        onChangeValue={(val) => updateItem(item.id, { role: val })}
                        category="jobTitle"
                        domain={activeResume.domain}
                        placeholder={preset.placeholders.experienceRole}
                      />

                      <SuggestInput
                        label={`${COPY.forms.experience.orgLabel} *`}
                        value={item.organization}
                        onChangeValue={(val) => updateItem(item.id, { organization: val })}
                        category="company"
                        domain={activeResume.domain}
                        placeholder={preset.placeholders.experienceOrg}
                      />

                      <Input
                        label={COPY.forms.experience.locationLabel}
                        value={item.location}
                        onChange={(e) => updateItem(item.id, { location: e.target.value })}
                        placeholder={COPY.forms.experience.locationPlaceholder}
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          label={COPY.forms.experience.startLabel}
                          value={item.startDate}
                          onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                          placeholder={COPY.forms.experience.startPlaceholder}
                        />
                        <Input
                          label={COPY.forms.experience.endLabel}
                          disabled={item.isCurrent}
                          value={item.isCurrent ? '' : item.endDate}
                          onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                          placeholder={
                            item.isCurrent
                              ? COPY.forms.experience.presentPlaceholder
                              : COPY.forms.experience.endPlaceholder
                          }
                        />
                      </div>
                    </div>

                    <label className="inline-flex cursor-pointer items-center gap-2 text-[12px] text-ink-secondary">
                      <input
                        type="checkbox"
                        checked={item.isCurrent}
                        onChange={(e) =>
                          updateItem(item.id, {
                            isCurrent: e.target.checked,
                            endDate: e.target.checked ? '' : item.endDate,
                          })
                        }
                        className="h-3.5 w-3.5 rounded border-hairline accent-indigo-600"
                      />
                      {COPY.forms.experience.currentCheck}
                    </label>

                    <Input
                      label={COPY.forms.experience.linkLabel}
                      value={item.link ?? ''}
                      onChange={(e) => updateItem(item.id, { link: e.target.value })}
                      placeholder={COPY.forms.experience.linkPlaceholder}
                      type="url"
                      wrapperClassName="sm:col-span-2"
                    />

                    <div className="space-y-2 border-t border-hairline pt-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-medium text-ink-secondary">
                          {COPY.forms.experience.bulletsTitle}
                        </span>
                        <Button variant="tertiary" size="sm" onClick={() => addBullet(item.id)}>
                          <Plus size={13} strokeWidth={1.5} />
                          {COPY.forms.experience.addBullet}
                        </Button>
                      </div>

                      {item.bullets.map((bullet, bIdx) => (
                        <div key={bIdx} className="flex items-start gap-2">
                          <span className="mt-2 text-ink-muted">•</span>
                          <div className="flex-1">
                            <textarea
                              rows={2}
                              value={bullet}
                              onChange={(e) => updateBullet(item.id, bIdx, e.target.value)}
                              placeholder={preset.placeholders.experienceBullet}
                              className="ui-transition w-full rounded-control border border-hairline bg-canvas-surface px-2.5 py-1.5 text-[13px] leading-relaxed text-ink-primary placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
                            />
                          </div>
                          <div className="mt-1 flex items-center gap-0.5">
                            <HelpMeWriteButton
                              currentText={bullet}
                              onApply={(nextText) => updateBullet(item.id, bIdx, nextText)}
                            />
                            <button
                              type="button"
                              onClick={() => removeBullet(item.id, bIdx)}
                              aria-label={COPY.forms.experience.removeBulletAria}
                              className="rounded p-1 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                            >
                              <Trash2 size={13} strokeWidth={1.5} />
                            </button>
                          </div>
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
