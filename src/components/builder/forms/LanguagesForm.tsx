import { Languages, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { SuggestInput } from '../../../features/suggest/SuggestInput';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { LanguageItem } from '../../../types/resume';
import { Button, EmptyState, Select } from '../../ui';

function makeId() {
  return `lang-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const PROFICIENCY_LEVELS: LanguageItem['proficiency'][] = [
  'Native / Bilingual',
  'Fluent',
  'Professional Working',
  'Intermediate',
  'Elementary',
];

export function LanguagesForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const items = activeResume.data.languages;

  const addItem = () => {
    const newItem: LanguageItem = {
      id: makeId(),
      language: '',
      proficiency: 'Professional Working',
    };
    updateSectionData('languages', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<LanguageItem>) => {
    updateSectionData(
      'languages',
      items.map((l) => (l.id === id ? { ...l, ...patch } : l)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'languages',
      items.filter((l) => l.id !== id),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">{COPY.forms.languages.subtitle}</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.languages.addButton}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Languages size={16} strokeWidth={1.5} />}
          title={COPY.forms.languages.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addItem}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.languages.addButton}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item) => (
            <div key={item.id} className="flex flex-wrap items-center gap-2 p-3 bg-canvas-surface">
              <SuggestInput
                value={item.language}
                onChangeValue={(val) => updateItem(item.id, { language: val })}
                category="language"
                domain={activeResume.domain}
                placeholder={COPY.forms.languages.placeholder}
                wrapperClassName="min-w-[140px] flex-1"
              />
              <Select
                value={item.proficiency}
                onChange={(e) =>
                  updateItem(item.id, {
                    proficiency: e.target.value as LanguageItem['proficiency'],
                  })
                }
                aria-label={COPY.forms.languages.levelAria}
                wrapperClassName="min-w-[155px]"
              >
                {PROFICIENCY_LEVELS.map((lvl) => (
                  <option key={lvl} value={lvl}>
                    {lvl}
                  </option>
                ))}
              </Select>
              <button
                type="button"
                onClick={() => removeItem(item.id)}
                aria-label={COPY.forms.languages.removeAria}
                className="ui-transition inline-flex h-9 w-9 items-center justify-center rounded-control text-ink-muted hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950/30 cursor-pointer"
              >
                <Trash2 size={14} strokeWidth={1.5} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
