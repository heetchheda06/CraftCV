import { HeartHandshake, Plus, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { VolunteeringItem } from '../../../types/resume';
import { Button, EmptyState, Input, Textarea } from '../../ui';

function makeId() {
  return `vol-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function VolunteeringForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.volunteering;

  const addItem = () => {
    const newItem: VolunteeringItem = {
      id: makeId(),
      role: '',
      organization: '',
      dateRange: '',
      description: '',
    };
    updateSectionData('volunteering', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<VolunteeringItem>) => {
    updateSectionData(
      'volunteering',
      items.map((v) => (v.id === id ? { ...v, ...patch } : v)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'volunteering',
      items.filter((v) => v.id !== id),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">Community or pro bono work.</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          Add role
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<HeartHandshake size={16} strokeWidth={1.5} />}
          title="No volunteering entries yet"
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Role *"
                    value={item.role}
                    onChange={(e) => updateItem(item.id, { role: e.target.value })}
                    placeholder="Volunteer Coordinator"
                  />
                  <Input
                    label="Organization *"
                    value={item.organization}
                    onChange={(e) => updateItem(item.id, { organization: e.target.value })}
                    placeholder="Habitat for Humanity"
                  />
                  <Input
                    label="Timeframe"
                    value={item.dateRange}
                    onChange={(e) => updateItem(item.id, { dateRange: e.target.value })}
                    placeholder="2022 – Present"
                    wrapperClassName="sm:col-span-2"
                  />
                  <Textarea
                    label="Activities & impact"
                    rows={2}
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Contribution and outcomes..."
                    wrapperClassName="sm:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete volunteering entry"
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
