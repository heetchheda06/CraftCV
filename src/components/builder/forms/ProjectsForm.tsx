import { FolderKanban, Plus, Trash2 } from 'lucide-react';
import { getDomainPreset } from '../../../data/domains';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { ProjectItem } from '../../../types/resume';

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
      items.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'projects',
      items.filter((p) => p.id !== id)
    );
  };

  const inputClass =
    'w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
          {preset.placeholders.projectsLabel}
        </span>
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Project
        </button>
      </div>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center dark:border-slate-700 dark:bg-slate-900/40">
          <FolderKanban className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            No projects or case highlights yet
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Add capstones, exhibitions, clinical quality initiatives, client engagements, or builds.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Project / Initiative Title *
                    </label>
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) => updateItem(item.id, { title: e.target.value })}
                      placeholder="e.g., Community Clinic Outreach Program / Brand Rehaul"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Your Role or Context
                    </label>
                    <input
                      type="text"
                      value={item.roleOrContext}
                      onChange={(e) => updateItem(item.id, { roleOrContext: e.target.value })}
                      placeholder="e.g., Lead Coordinator"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Date / Timeframe
                    </label>
                    <input
                      type="text"
                      value={item.dateRange}
                      onChange={(e) => updateItem(item.id, { dateRange: e.target.value })}
                      placeholder="e.g., Fall 2025"
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Link (Optional)
                    </label>
                    <input
                      type="text"
                      value={item.link}
                      onChange={(e) => updateItem(item.id, { link: e.target.value })}
                      placeholder="e.g., https://github.com/username/project"
                      className={inputClass}
                    />
                    <p className="mt-1 text-[11px] text-slate-400">
                      Shown cleanly as a clickable “Project Link” on your resume and exported PDF.
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Summary &amp; Outcome
                    </label>
                    <textarea
                      rows={2}
                      value={item.description}
                      onChange={(e) => updateItem(item.id, { description: e.target.value })}
                      placeholder="Describe the goal, your contribution, and measurable outcomes..."
                      className={inputClass}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Key Highlights (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={item.highlights.join('\n')}
                      onChange={(e) =>
                        updateItem(item.id, {
                          highlights: e.target.value.split('\n'),
                        })
                      }
                      placeholder="Result 1&#10;Result 2"
                      className={`${inputClass} text-xs`}
                    />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete project"
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
