import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { PublicationItem } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';

function makeId() {
  return `pub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function PublicationsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.publications;

  const addItem = () => {
    const newItem: PublicationItem = {
      id: makeId(),
      title: '',
      authors: '',
      venue: '',
      year: '',
      linkOrDoi: '',
      summary: '',
    };
    updateSectionData('publications', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<PublicationItem>) => {
    updateSectionData(
      'publications',
      items.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'publications',
      items.filter((p) => p.id !== id),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">Papers, briefs &amp; talks.</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          Add publication
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={16} strokeWidth={1.5} />}
          title="No publications yet"
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Input
                    label="Title *"
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder="Paper or presentation title"
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label="Authors"
                    value={item.authors}
                    onChange={(e) => updateItem(item.id, { authors: e.target.value })}
                    placeholder="Mercer, J., & Okafor, C."
                  />
                  <Input
                    label="Year"
                    value={item.year}
                    onChange={(e) => updateItem(item.id, { year: e.target.value })}
                    placeholder="2024"
                  />
                  <Input
                    label="Venue / publisher"
                    value={item.venue}
                    onChange={(e) => updateItem(item.id, { venue: e.target.value })}
                    placeholder="Oxford University Press"
                  />
                  <Input
                    label="DOI or link"
                    value={item.linkOrDoi}
                    onChange={(e) => updateItem(item.id, { linkOrDoi: e.target.value })}
                    placeholder="doi:10.1016/..."
                  />
                  <Input
                    label="Brief note (optional)"
                    value={item.summary}
                    onChange={(e) => updateItem(item.id, { summary: e.target.value })}
                    placeholder="Key finding or recognition"
                    wrapperClassName="sm:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete publication"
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
