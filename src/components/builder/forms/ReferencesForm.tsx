import { Plus, Trash2, Users } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { ReferenceItem } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';

function makeId() {
  return `ref-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ReferencesForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.references;
  const onRequest = activeResume.data.referencesOnRequest;

  const addItem = () => {
    const newItem: ReferenceItem = {
      id: makeId(),
      name: '',
      titleAndOrg: '',
      relationship: '',
      contact: '',
    };
    updateSectionData('references', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<ReferenceItem>) => {
    updateSectionData(
      'references',
      items.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'references',
      items.filter((r) => r.id !== id),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-hairline bg-canvas-subtle/50 p-3">
        <label className="inline-flex cursor-pointer items-center gap-2 text-[13px] text-ink-primary">
          <input
            type="checkbox"
            checked={onRequest}
            onChange={(e) => updateSectionData('referencesOnRequest', e.target.checked)}
            className="h-3.5 w-3.5 rounded border-hairline accent-indigo-600"
          />
          “References available upon request”
        </label>

        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          Add reference
        </Button>
      </div>

      {items.length === 0 && !onRequest ? (
        <EmptyState
          icon={<Users size={16} strokeWidth={1.5} />}
          title="No references added"
        />
      ) : items.length > 0 ? (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Full name *"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    placeholder="Dr. Eleanor Vance"
                  />
                  <Input
                    label="Title & organization"
                    value={item.titleAndOrg}
                    onChange={(e) => updateItem(item.id, { titleAndOrg: e.target.value })}
                    placeholder="Director, Apex Co."
                  />
                  <Input
                    label="Relationship"
                    value={item.relationship}
                    onChange={(e) => updateItem(item.id, { relationship: e.target.value })}
                    placeholder="Former Supervisor"
                  />
                  <Input
                    label="Email or phone"
                    value={item.contact}
                    onChange={(e) => updateItem(item.id, { contact: e.target.value })}
                    placeholder="e.vance@company.com"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete reference"
                  className="ui-transition rounded-control p-1.5 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
