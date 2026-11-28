import { useState } from 'react';
import { ChevronDown, GraduationCap, Plus, Trash2 } from 'lucide-react';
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-[12px] text-ink-muted">
          Degrees, diplomas, or training
        </span>
        <Button variant="primary" size="sm" onClick={addEntry}>
          <Plus size={14} strokeWidth={1.5} />
          Add education
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<GraduationCap size={16} strokeWidth={1.5} />}
          title="No education added yet"
          description="Add college degrees, trade apprenticeships, or vocational programs."
          action={
            <Button variant="secondary" size="sm" onClick={addEntry}>
              <Plus size={14} strokeWidth={1.5} />
              Add education
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => {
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
                        {item.degree || 'Untitled degree'}
                      </p>
                      <p className="truncate text-[12px] text-ink-muted">
                        {item.institution || 'Institution'}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeItem(item.id)}
                    aria-label="Delete education"
                    className="rounded p-1 text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                  >
                    <Trash2 size={14} strokeWidth={1.5} />
                  </button>
                </div>

                {isOpen && (
                  <div className="grid gap-3 bg-canvas-surface p-3.5 sm:grid-cols-2">
                    <Input
                      label="Degree or qualification *"
                      value={item.degree}
                      onChange={(e) => updateItem(item.id, { degree: e.target.value })}
                      placeholder="B.S. in Nursing (BSN)"
                      wrapperClassName="sm:col-span-2"
                    />

                    <Input
                      label="Institution *"
                      value={item.institution}
                      onChange={(e) => updateItem(item.id, { institution: e.target.value })}
                      placeholder="University of Michigan"
                    />

                    <Input
                      label="Location"
                      value={item.location}
                      onChange={(e) => updateItem(item.id, { location: e.target.value })}
                      placeholder="Ann Arbor, MI"
                    />

                    <Input
                      label="Start"
                      value={item.startDate}
                      onChange={(e) => updateItem(item.id, { startDate: e.target.value })}
                      placeholder="2020-09"
                    />

                    <Input
                      label="End / expected"
                      disabled={item.isCurrent}
                      value={item.isCurrent ? '' : item.endDate}
                      onChange={(e) => updateItem(item.id, { endDate: e.target.value })}
                      placeholder={item.isCurrent ? 'In progress' : '2024-05'}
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
                        Currently enrolled
                      </label>
                    </div>

                    <Input
                      label="GPA or honors"
                      value={item.gpaOrHonors}
                      onChange={(e) => updateItem(item.id, { gpaOrHonors: e.target.value })}
                      placeholder="Magna Cum Laude (3.85)"
                    />

                    <Input
                      label="Coursework or thesis"
                      value={item.details}
                      onChange={(e) => updateItem(item.id, { details: e.target.value })}
                      placeholder="Relevant coursework"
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
