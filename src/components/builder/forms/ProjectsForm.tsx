import { ChevronDown, ChevronUp, FolderKanban, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { getDomainPreset } from '../../../data/domains';
import { HelpMeWriteButton } from '../../../features/ai/bulletTools';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { ProjectItem } from '../../../types/resume';
import { Button, EmptyState, Input, Textarea } from '../../ui';

function makeId() {
  return `proj-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function ProjectsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const preset = getDomainPreset(activeResume.domain);
  const items = activeResume.data.projects;

  const addProject = () => {
    const newItem: ProjectItem = {
      id: makeId(),
      title: '',
      roleOrContext: '',
      dateRange: '',
      link: '',
      description: '',
      highlights: [],
    };
    updateSectionData('projects', [newItem, ...items]);
  };

  const updateItem = (id: string, patch: Partial<ProjectItem>) => {
    updateSectionData(
      'projects',
      items.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'projects',
      items.filter((p) => p.id !== id),
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(nextIdx, 0, moved);
    updateSectionData('projects', next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">{preset.placeholders.projectsLabel}</span>
        <Button variant="primary" size="sm" onClick={addProject}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.projects.addButton}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={16} strokeWidth={1.5} />}
          title={COPY.forms.projects.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addProject}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.projects.addButton}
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
                    label={`${COPY.forms.projects.titleLabel} *`}
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder={COPY.forms.projects.titlePlaceholder}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label={COPY.forms.projects.roleLabel}
                    value={item.roleOrContext}
                    onChange={(e) => updateItem(item.id, { roleOrContext: e.target.value })}
                    placeholder={COPY.forms.projects.rolePlaceholder}
                  />
                  <Input
                    label={COPY.forms.projects.dateLabel}
                    value={item.dateRange}
                    onChange={(e) => updateItem(item.id, { dateRange: e.target.value })}
                    placeholder={COPY.forms.projects.datePlaceholder}
                  />
                  <Input
                    label={COPY.forms.projects.linkLabel}
                    value={item.link}
                    onChange={(e) => updateItem(item.id, { link: e.target.value })}
                    placeholder={COPY.forms.projects.linkPlaceholder}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Textarea
                    label={
                      <span className="flex items-center justify-between gap-2">
                        <span>{COPY.forms.projects.summaryLabel}</span>
                        <HelpMeWriteButton
                          currentText={item.description}
                          onApply={(nextText) => updateItem(item.id, { description: nextText })}
                        />
                      </span>
                    }
                    rows={2}
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder={COPY.forms.projects.summaryPlaceholder}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Textarea
                    label={COPY.forms.projects.highlightsLabel}
                    rows={2}
                    value={item.highlights.join('\n')}
                    onChange={(e) =>
                      updateItem(item.id, { highlights: e.target.value.split('\n') })
                    }
                    placeholder={COPY.forms.projects.highlightsPlaceholder}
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
                    aria-label={COPY.forms.projects.deleteAria}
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
