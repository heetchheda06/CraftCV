import { Award, Plus, Trash2 } from 'lucide-react';
import { getDomainPreset } from '../../../data/domains';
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

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">Certificates, courses &amp; licenses.</span>
        <Button variant="primary" size="sm" onClick={addItem}>
          <Plus size={14} strokeWidth={1.5} />
          Add license
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Award size={16} strokeWidth={1.5} />}
          title="No certifications added yet"
          description={preset.placeholders.certificationExample}
          action={
            <Button variant="secondary" size="sm" onClick={addItem}>
              <Plus size={14} strokeWidth={1.5} />
              Add certificate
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
                    label="Certification or license *"
                    value={item.name}
                    onChange={(e) => updateItem(item.id, { name: e.target.value })}
                    placeholder={preset.placeholders.certificationExample}
                    wrapperClassName="sm:col-span-2"
                  />
                  <Input
                    label="Issuing body"
                    value={item.issuer}
                    onChange={(e) => updateItem(item.id, { issuer: e.target.value })}
                    placeholder="State Licensing Board"
                  />
                  <Input
                    label="Credential ID"
                    value={item.credentialId}
                    onChange={(e) => updateItem(item.id, { credentialId: e.target.value })}
                    placeholder="LIC-298412"
                  />
                  <Input
                    label="Issued"
                    value={item.issueDate}
                    onChange={(e) => updateItem(item.id, { issueDate: e.target.value })}
                    placeholder="2023-05"
                  />
                  <Input
                    label="Expires (optional)"
                    value={item.expiryDate}
                    onChange={(e) => updateItem(item.id, { expiryDate: e.target.value })}
                    placeholder="2027-05"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.id)}
                  aria-label="Delete certification"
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
