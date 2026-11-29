import { Layers, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { CustomSection, CustomSectionEntry } from '../../../types/resume';
import { Button, EmptyState, Input, Textarea } from '../../ui';

function makeId(prefix: string) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function CustomSectionsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const sections = activeResume.data.customSections;

  const addSection = () => {
    const newSec: CustomSection = {
      id: makeId('csec'),
      sectionTitle: COPY.forms.customSections.defaultTitle,
      entries: [
        {
          id: makeId('cent'),
          title: '',
          subtitle: '',
          dateRange: '',
          description: '',
        },
      ],
    };
    updateSectionData('customSections', [...sections, newSec]);
  };

  const updateSectionTitle = (secId: string, title: string) => {
    updateSectionData(
      'customSections',
      sections.map((s) => (s.id === secId ? { ...s, sectionTitle: title } : s)),
    );
  };

  const removeSection = (secId: string) => {
    updateSectionData(
      'customSections',
      sections.filter((s) => s.id !== secId),
    );
  };

  const addEntry = (secId: string) => {
    const newEntry: CustomSectionEntry = {
      id: makeId('cent'),
      title: '',
      subtitle: '',
      dateRange: '',
      description: '',
    };
    updateSectionData(
      'customSections',
      sections.map((s) => (s.id === secId ? { ...s, entries: [...s.entries, newEntry] } : s)),
    );
  };

  const updateEntry = (secId: string, entryId: string, patch: Partial<CustomSectionEntry>) => {
    updateSectionData(
      'customSections',
      sections.map((s) =>
        s.id === secId
          ? {
              ...s,
              entries: s.entries.map((e) => (e.id === entryId ? { ...e, ...patch } : e)),
            }
          : s,
      ),
    );
  };

  const removeEntry = (secId: string, entryId: string) => {
    updateSectionData(
      'customSections',
      sections.map((s) =>
        s.id === secId ? { ...s, entries: s.entries.filter((e) => e.id !== entryId) } : s,
      ),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">{COPY.forms.customSections.subtitle}</span>
        <Button variant="primary" size="sm" onClick={addSection}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.customSections.addButton}
        </Button>
      </div>

      {sections.length === 0 ? (
        <EmptyState
          icon={<Layers size={16} strokeWidth={1.5} />}
          title={COPY.forms.customSections.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addSection}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.customSections.addButton}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {sections.map((sec) => (
            <div key={sec.id} className="space-y-3 p-3.5 bg-canvas-surface">
              <div className="flex items-center gap-2 border-b border-hairline pb-2.5">
                <Input
                  value={sec.sectionTitle}
                  onChange={(e) => updateSectionTitle(sec.id, e.target.value)}
                  placeholder={COPY.forms.customSections.headingPlaceholder}
                  className="font-medium"
                  wrapperClassName="flex-1"
                />
                <Button variant="secondary" size="sm" onClick={() => addEntry(sec.id)}>
                  <Plus size={13} strokeWidth={1.5} />
                  {COPY.forms.customSections.addEntry}
                </Button>
                <button
                  type="button"
                  onClick={() => removeSection(sec.id)}
                  aria-label={COPY.forms.customSections.deleteSectionAria}
                  className="ui-transition inline-flex h-8 w-8 items-center justify-center rounded-control text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                >
                  <Trash2 size={14} strokeWidth={1.5} />
                </button>
              </div>

              <div className="divide-y divide-hairline">
                {sec.entries.map((entry) => (
                  <div key={entry.id} className="grid gap-2.5 py-2.5 first:pt-0 last:pb-0 sm:grid-cols-2">
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <Input
                        value={entry.title}
                        onChange={(e) => updateEntry(sec.id, entry.id, { title: e.target.value })}
                        placeholder={`${COPY.forms.customSections.entryTitlePlaceholder} *`}
                        wrapperClassName="flex-1"
                      />
                      <button
                        type="button"
                        onClick={() => removeEntry(sec.id, entry.id)}
                        aria-label={COPY.forms.customSections.removeEntryAria}
                        className="ui-transition inline-flex h-9 w-9 items-center justify-center rounded-control text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
                      >
                        <Trash2 size={14} strokeWidth={1.5} />
                      </button>
                    </div>
                    <Input
                      value={entry.subtitle}
                      onChange={(e) => updateEntry(sec.id, entry.id, { subtitle: e.target.value })}
                      placeholder="Organization / subtitle"
                    />
                    <Input
                      value={entry.dateRange}
                      onChange={(e) => updateEntry(sec.id, entry.id, { dateRange: e.target.value })}
                      placeholder="Date / year"
                    />
                    <Textarea
                      rows={2}
                      value={entry.description}
                      onChange={(e) => updateEntry(sec.id, entry.id, { description: e.target.value })}
                      placeholder="Details..."
                      wrapperClassName="sm:col-span-2"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
