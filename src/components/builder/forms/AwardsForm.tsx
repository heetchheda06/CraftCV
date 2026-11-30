import { ChevronDown, ChevronUp, Plus, Trash2, Trophy } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { HelpMeWriteButton } from '../../../features/ai/bulletTools';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { AwardItem } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';

function makeId() {
  return `aw-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function AwardsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.awards;

  const addItem = () => {
    const newItem: AwardItem = {
      id: makeId(),
      title: '',
      issuer: '',
      date: '',
      description: '',
    };
    updateSectionData('awards', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<AwardItem>) => {
    updateSectionData(
      'awards',
      items.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'awards',
      items.filter((a) => a.id !== id),
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(nextIdx, 0, moved);
    updateSectionData('awards', next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">{COPY.forms.awards.subtitle}</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.awards.addButton}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Trophy size={16} strokeWidth={1.5} />}
          title={COPY.forms.awards.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addItem}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.awards.addButton}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item, idx) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Input
                    label={`${COPY.forms.awards.titleLabel} *`}
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder={COPY.forms.awards.titlePlaceholder}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label={COPY.forms.awards.issuerLabel}
                    value={item.issuer}
                    onChange={(e) => updateItem(item.id, { issuer: e.target.value })}
                    placeholder={COPY.forms.awards.issuerPlaceholder}
                  />
                  <Input
                    label={COPY.forms.awards.dateLabel}
                    value={item.date}
                    onChange={(e) => updateItem(item.id, { date: e.target.value })}
                    placeholder={COPY.forms.awards.datePlaceholder}
                  />
                  <Input
                    label={
                      <span className="flex items-center justify-between gap-2">
                        <span>{COPY.forms.awards.noteLabel}</span>
                        <HelpMeWriteButton
                          currentText={item.description}
                          onApply={(nextText) => updateItem(item.id, { description: nextText })}
                        />
                      </span>
                    }
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder={COPY.forms.awards.notePlaceholder}
                    wrapperClassName="sm:col-span-2"
                  />
                </div>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    aria-label="Move up"
                    className="rounded p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronUp size={14} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    aria-label="Move down"
                    className="rounded p-1.5 text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary disabled:opacity-30 cursor-pointer"
                  >
                    <ChevronDown size={14} strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label={COPY.forms.awards.deleteAria}
                    className="ui-transition rounded p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
