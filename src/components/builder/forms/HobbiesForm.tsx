import { useState } from 'react';
import { Coffee, X } from 'lucide-react';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import { Button, EmptyState, Input } from '../../ui';

export function HobbiesForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const hobbies = activeResume.data.hobbies;
  const [draft, setDraft] = useState('');

  const addHobby = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    const newItems = trimmed
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !hobbies.includes(s));
    if (newItems.length > 0) {
      updateSectionData('hobbies', [...hobbies, ...newItems]);
    }
    setDraft('');
  };

  const removeHobby = (item: string) => {
    updateSectionData(
      'hobbies',
      hobbies.filter((h) => h !== item),
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addHobby();
            }
          }}
          placeholder="Add interest (e.g., Marathon Running, Ceramics)"
          wrapperClassName="flex-1"
        />
        <Button variant="primary" size="md" onClick={addHobby}>
          Add
        </Button>
      </div>

      {hobbies.length === 0 ? (
        <EmptyState
          icon={<Coffee size={16} strokeWidth={1.5} />}
          title="No hobbies added"
          description="Optional interests for entry-level or creative CVs."
        />
      ) : (
        <div className="flex flex-wrap gap-1.5">
          {hobbies.map((hobby) => (
            <span
              key={hobby}
              className="inline-flex items-center gap-1 rounded-full border border-hairline bg-canvas-subtle px-2.5 py-1 text-[12px] text-ink-primary"
            >
              {hobby}
              <button
                type="button"
                onClick={() => removeHobby(hobby)}
                aria-label={`Remove ${hobby}`}
                className="rounded-full p-0.5 text-ink-muted hover:text-ink-primary cursor-pointer"
              >
                <X size={12} strokeWidth={1.5} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
