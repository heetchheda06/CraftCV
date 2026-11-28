import { Plus, Trash2, Trophy } from 'lucide-react';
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">Honors, fellowships &amp; awards.</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          Add award
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Trophy size={16} strokeWidth={1.5} />}
          title="No awards yet"
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Award title *"
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder="Employee Excellence Award"
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label="Issuer"
                    value={item.issuer}
                    onChange={(e) => updateItem(item.id, { issuer: e.target.value })}
                    placeholder="Organization"
                  />
                  <Input
                    label="Date"
                    value={item.date}
                    onChange={(e) => updateItem(item.id, { date: e.target.value })}
                    placeholder="2024"
                  />
                  <Input
                    label="Note (optional)"
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Top 1% of applicants"
                    wrapperClassName="sm:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete award"
                  className="ui-transition rounded-control p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
