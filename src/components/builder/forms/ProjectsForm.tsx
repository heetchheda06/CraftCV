import { FolderKanban, Plus, Trash2 } from 'lucide-react';
import { getDomainPreset } from '../../../data/domains';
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">{preset.placeholders.projectsLabel}</span>
        <Button variant="primary" size="sm" onClick={addProject}>
          <Plus size={14} strokeWidth={1.5} />
          Add project
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<FolderKanban size={16} strokeWidth={1.5} />}
          title="No projects added yet"
          description="Add capstones, exhibitions, client work, or builds."
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Project title *"
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder="Community Clinic Outreach / Brand Rehaul"
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label="Role or context"
                    value={item.roleOrContext}
                    onChange={(e) => updateItem(item.id, { roleOrContext: e.target.value })}
                    placeholder="Lead Coordinator"
                  />
                  <Input
                    label="Timeframe"
                    value={item.dateRange}
                    onChange={(e) => updateItem(item.id, { dateRange: e.target.value })}
                    placeholder="Fall 2025"
                  />
                  <Input
                    label="Link (optional)"
                    value={item.link}
                    onChange={(e) => updateItem(item.id, { link: e.target.value })}
                    placeholder="https://github.com/username/project"
                    hint="Displayed cleanly as “Project Link” in your resume."
                    wrapperClassName="sm:col-span-2"
                  />
                  <Textarea
                    label="Summary & outcome"
                    rows={2}
                    value={item.description}
                    onChange={(e) => updateItem(item.id, { description: e.target.value })}
                    placeholder="Goal, contribution, and measurable outcome..."
                    wrapperClassName="sm:col-span-2"
                  />
                  <Textarea
                    label="Highlights (one per line)"
                    rows={2}
                    value={item.highlights.join('\n')}
                    onChange={(e) =>
                      updateItem(item.id, { highlights: e.target.value.split('\n') })
                    }
                    placeholder={'Result 1\nResult 2'}
                    wrapperClassName="sm:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete project"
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
