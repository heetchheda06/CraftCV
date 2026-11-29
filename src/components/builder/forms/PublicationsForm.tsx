import { BookOpen, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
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
        <span className="text-[12px] text-ink-muted">{COPY.forms.publications.subtitle}</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.publications.addButton}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={16} strokeWidth={1.5} />}
          title={COPY.forms.publications.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addItem}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.publications.addButton}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <Input
                    label={`${COPY.forms.publications.titleLabel} *`}
                    value={item.title}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder={COPY.forms.publications.titlePlaceholder}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label={COPY.forms.publications.authorsLabel}
                    value={item.authors}
                    onChange={(e) => updateItem(item.id, { authors: e.target.value })}
                    placeholder={COPY.forms.publications.authorsPlaceholder}
                  />
                  <Input
                    label={COPY.forms.publications.yearLabel}
                    value={item.year}
                    onChange={(e) => updateItem(item.id, { year: e.target.value })}
                    placeholder={COPY.forms.publications.yearPlaceholder}
                  />
                  <Input
                    label={COPY.forms.publications.venueLabel}
                    value={item.venue}
                    onChange={(e) => updateItem(item.id, { venue: e.target.value })}
                    placeholder={COPY.forms.publications.venuePlaceholder}
                  />
                  <Input
                    label={COPY.forms.publications.linkLabel}
                    value={item.linkOrDoi}
                    onChange={(e) => updateItem(item.id, { linkOrDoi: e.target.value })}
                    placeholder={COPY.forms.publications.linkPlaceholder}
                  />
                  <Input
                    label={COPY.forms.publications.noteLabel}
                    value={item.summary}
                    onChange={(e) => updateItem(item.id, { summary: e.target.value })}
                    placeholder={COPY.forms.publications.notePlaceholder}
                    wrapperClassName="sm:col-span-2"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label={COPY.forms.publications.deleteAria}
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
