import { useState } from 'react';
import { ChevronDown, ChevronUp, GraduationCap, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { SuggestInput } from '../../../features/suggest/SuggestInput';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { EducationItem } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';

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
      items.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'education',
      items.filter((item) => item.id !== id),
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(nextIdx, 0, moved);
    updateSectionData('education', next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-ink-muted">
          {COPY.forms.education.subtitle}
        </span>
        <Button variant="primary" size="sm" onClick={addEntry}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.education.addButton}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<GraduationCap size={16} strokeWidth={1.5} />}
          title={COPY.forms.education.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addEntry}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.education.emptyAction}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item, idx) => {
            const isOpen = expandedId === item.id;
            return (
              <div key={item.id}>
                <div className="flex items-center justify-between gap-2 bg-canvas-subtle/35 px-3 py-2.5">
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
                        {item.degree || COPY.forms.education.untitled}
                      </p>
                      <p className="truncate text-[12px] text-ink-muted">
                        {item.institution || COPY.forms.education.institutionFallback}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveItem(idx, -1)}
                      aria-label="Move up"
                      className="rounded p-1 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronUp size={14} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => moveItem(idx, 1)}
                      aria-label="Move down"
                      className="rounded p-1 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                    >
                      <ChevronDown size={14} strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      aria-label={COPY.forms.education.deleteAria}
                      className="rounded p-1 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                    >
                      <Trash2 size={14} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>

                {isOpen && (
                  <div className="grid gap-3 bg-canvas-surface p-3.5 sm:grid-cols-2">
                    <SuggestInput
                      label={`${COPY.forms.education.degreeLabel} *`}
                      value={item.degree}
                      onChangeValue={(val) => updateItem(item.id, { degree: val })}
                      category="degree"
                      domain={activeResume.domain}
                      placeholder={COPY.forms.education.degreePlaceholder}
                      wrapperClassName="sm:col-span-2"
                    />

                    <SuggestInput
                      label={`${COPY.forms.education.institutionLabel} *`}
                      value={item.institution}
                      onChangeValue={(val) => updateItem(item.id, { institution: val })}
                      category="school"
                      domain={activeResume.domain}
                      placeholder={COPY.forms.education.institutionPlaceholder}
                    />

                    <Input
                      label={COPY.forms.education.locationLabel}
                      value={item.location}
                      onChange={(e) => updateItem(item.id, { location: e.target.value })}
                      placeholder={COPY.forms.education.locationPlaceholder}
                    />

                    <Input
                      label={COPY.forms.education.startLabel}
                      value={item.startDate}
                      onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                      placeholder={COPY.forms.education.startPlaceholder}
                    />

                    <Input
                      label={COPY.forms.education.endLabel}
                      disabled={item.isCurrent}
                      value={item.isCurrent ? '' : item.endDate}
                      onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                      placeholder={
                        item.isCurrent
                          ? COPY.forms.education.inProgressPlaceholder
                          : COPY.forms.education.endPlaceholder
                      }
                    />

                    <div className="sm:col-span-2">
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
                        {COPY.forms.education.currentCheck}
                      </label>
                    </div>

                    <Input
                      label={COPY.forms.education.gpaLabel}
                      value={item.gpaOrHonors}
                      onChange={(e) => updateItem(item.id, { gpaOrHonors: e.target.value })}
                      placeholder={COPY.forms.education.gpaPlaceholder}
                    />

                    <Input
                      label={COPY.forms.education.detailsLabel}
                      value={item.details}
                      onChange={(e) => updateItem(item.id, { details: e.target.value })}
                      placeholder={COPY.forms.education.detailsPlaceholder}
                    />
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
