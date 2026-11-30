import { Award, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { getDomainPreset } from '../../../data/domains';
import { SuggestInput } from '../../../features/suggest/SuggestInput';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { CertificationItem } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';

function makeId() {
  return `cert-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function CertificationsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const preset = getDomainPreset(activeResume.domain);
  const items = activeResume.data.certifications;

  const addItem = () => {
    const newItem: CertificationItem = {
      id: makeId(),
      name: '',
      issuer: '',
      issueDate: '',
      expiryDate: '',
      credentialId: '',
    };
    updateSectionData('certifications', [...items, newItem]);
  };

  const updateItem = (id: string, patch: Partial<CertificationItem>) => {
    updateSectionData(
      'certifications',
      items.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );
  };

  const removeItem = (id: string) => {
    updateSectionData(
      'certifications',
      items.filter((c) => c.id !== id),
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(nextIdx, 0, moved);
    updateSectionData('certifications', next);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">{COPY.forms.certifications.subtitle}</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          {COPY.forms.certifications.addButton}
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Award size={16} strokeWidth={1.5} />}
          title={COPY.forms.certifications.emptyTitle}
          action={
            <Button variant="secondary" size="sm" onClick={addItem}>
              <Plus size={14} strokeWidth={1.5} />
              {COPY.forms.certifications.emptyAction}
            </Button>
          }
        />
      ) : (
        <div className="divide-y divide-hairline rounded-control border border-hairline">
          {items.map((item, idx) => (
            <div key={item.id} className="p-3.5 bg-canvas-surface">
              <div className="flex items-start justify-between gap-2">
                <div className="grid flex-1 gap-3 sm:grid-cols-2">
                  <SuggestInput
                    label={`${COPY.forms.certifications.nameLabel} *`}
                    value={item.name}
                    onChangeValue={(val) => updateItem(item.id, { name: val })}
                    category="certification"
                    domain={activeResume.domain}
                    placeholder={preset.placeholders.certificationExample}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label={COPY.forms.certifications.issuerLabel}
                    value={item.issuer}
                    onChange={(e) => updateItem(item.id, { issuer: e.target.value })}
                    placeholder={COPY.forms.certifications.issuerPlaceholder}
                  />
                  <Input
                    label={COPY.forms.certifications.idLabel}
                    value={item.credentialId}
                    onChange={(e) => updateItem(item.id, { credentialId: e.target.value })}
                    placeholder={COPY.forms.certifications.idPlaceholder}
                  />
                  <Input
                    label={COPY.forms.certifications.issuedLabel}
                    value={item.issueDate}
                    onChange={(e) => updateItem(item.id, { issueDate: e.target.value })}
                    placeholder={COPY.forms.certifications.issuedPlaceholder}
                  />
                  <Input
                    label={COPY.forms.certifications.expiresLabel}
                    value={item.expiryDate}
                    onChange={(e) => updateItem(item.id, { expiryDate: e.target.value })}
                    placeholder={COPY.forms.certifications.expiresPlaceholder}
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
                    aria-label={COPY.forms.certifications.deleteAria}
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
