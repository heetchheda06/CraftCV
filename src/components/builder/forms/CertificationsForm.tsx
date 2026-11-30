import { Award, ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { COPY } from '../../../content/copy';
import { getDomainPreset } from '../../../data/domains';
import { SuggestInput } from '../../../features/suggest/SuggestInput';
import { useActiveResume, useResumeStore } from '../../../store/useResumeStore';
import type { CertificationItem, CertificationKind } from '../../../types/resume';
import { Button, EmptyState, Input } from '../../ui';

function makeId() {
  return `cert-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

const KIND_OPTIONS: Array<{ value: CertificationKind; label: string }> = [
  { value: 'certificate', label: COPY.forms.certifications.kindCertificate },
  { value: 'license', label: COPY.forms.certifications.kindLicense },
  { value: 'other', label: COPY.forms.certifications.kindOther },
];

export function CertificationsForm() {
  const activeResume = useActiveResume();
  const updateSectionData = useResumeStore((s) => s.updateSectionData);
  const updateCustomization = useResumeStore((s) => s.updateCustomization);
  const preset = getDomainPreset(activeResume.domain);
  const items = activeResume.data.certifications;
  const currentHeading =
    activeResume.customization.sectionHeadings?.certifications ?? 'Certifications & Licenses';

  const setSectionHeading = (value: string) => {
    updateCustomization({
      sectionHeadings: {
        ...activeResume.customization.sectionHeadings,
        certifications: value,
      },
    });
  };

  const addItem = (kind: CertificationKind = 'certificate') => {
    const newItem: CertificationItem = {
      id: makeId(),
      kind,
      customKind: '',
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

  const HEADING_PRESETS = [
    'Certifications & Licenses',
    'Certifications',
    'Certificates',
    'Licenses',
  ];

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-hairline bg-canvas-subtle/40 p-3 space-y-2">
        <span className="block text-[11.5px] font-medium text-ink-secondary">
          Heading on resume
        </span>
        <div className="flex flex-wrap gap-1.5">
          {HEADING_PRESETS.map((presetHeading) => {
            const active = currentHeading === presetHeading;
            return (
              <button
                key={presetHeading}
                type="button"
                onClick={() => setSectionHeading(presetHeading)}
                className={`ui-transition rounded-lg px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'border border-hairline bg-canvas-surface text-ink-muted hover:text-ink-primary'
                }`}
              >
                {presetHeading}
              </button>
            );
          })}
        </div>
        <Input
          value={currentHeading}
          onChange={(e) => setSectionHeading(e.target.value)}
          placeholder="Or type your own heading..."
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[12px] text-ink-muted">{COPY.forms.certifications.subtitle}</span>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button variant="primary" size="sm" onClick={() => addItem('certificate')}>
            <Plus size={14} strokeWidth={1.5} />
            {COPY.forms.certifications.kindCertificate}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => addItem('license')}>
            <Plus size={14} strokeWidth={1.5} />
            {COPY.forms.certifications.kindLicense}
          </Button>
          <Button variant="secondary" size="sm" onClick={() => addItem('other')}>
            <Plus size={14} strokeWidth={1.5} />
            {COPY.forms.certifications.kindOther}
          </Button>
        </div>
      </div>

      {items.length === 0 ? (
        <EmptyState
          icon={<Award size={16} strokeWidth={1.5} />}
          title={COPY.forms.certifications.emptyTitle}
          action={
            <div className="flex flex-wrap items-center justify-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => addItem('certificate')}>
                <Plus size={14} strokeWidth={1.5} />
                {COPY.forms.certifications.addCertificateButton}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => addItem('license')}>
                <Plus size={14} strokeWidth={1.5} />
                {COPY.forms.certifications.addLicenseButton}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => addItem('other')}>
                <Plus size={14} strokeWidth={1.5} />
                {COPY.forms.certifications.addOtherButton}
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-3">
          {items.map((item, idx) => {
            const activeKind: CertificationKind = item.kind ?? 'license';
            const nameLabel =
              activeKind === 'certificate'
                ? COPY.forms.certifications.certificateNameLabel
                : activeKind === 'license'
                  ? COPY.forms.certifications.licenseNameLabel
                  : item.customKind?.trim()
                    ? `${item.customKind.trim()} name`
                    : COPY.forms.certifications.otherNameLabel;
            const idLabel =
              activeKind === 'certificate'
                ? COPY.forms.certifications.certificateIdLabel
                : activeKind === 'license'
                  ? COPY.forms.certifications.licenseIdLabel
                  : COPY.forms.certifications.idLabel;
            const idPlaceholder =
              activeKind === 'certificate'
                ? COPY.forms.certifications.certificateIdPlaceholder
                : COPY.forms.certifications.idPlaceholder;
            const issuerPlaceholder =
              activeKind === 'certificate'
                ? COPY.forms.certifications.certificateIssuerPlaceholder
                : COPY.forms.certifications.issuerPlaceholder;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-hairline bg-canvas-surface p-3.5 shadow-sm space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-2.5">
                  <div
                    role="group"
                    aria-label={COPY.forms.certifications.kindLabel}
                    className="inline-flex rounded-xl border border-hairline bg-canvas-subtle/60 p-0.5"
                  >
                    {KIND_OPTIONS.map((opt) => {
                      const selected = activeKind === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => updateItem(item.id, { kind: opt.value })}
                          className={`ui-transition rounded-lg px-2.5 py-1 text-[11.5px] font-medium cursor-pointer ${
                            selected
                              ? 'bg-indigo-600 text-white shadow-sm'
                              : 'text-ink-muted hover:text-ink-primary'
                          }`}
                        >
                          {opt.label}
                        </button>
                      );
                    })}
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

                <div className="grid gap-3 sm:grid-cols-2">
                  {activeKind === 'other' && (
                    <Input
                      label={COPY.forms.certifications.customKindLabel}
                      value={item.customKind ?? ''}
                      onChange={(e) => updateItem(item.id, { customKind: e.target.value })}
                      placeholder={COPY.forms.certifications.customKindPlaceholder}
                      wrapperClassName="sm:col-span-2"
                    />
                  )}
                  <SuggestInput
                    label={`${nameLabel} *`}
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
                    placeholder={issuerPlaceholder}
                  />
                  <Input
                    label={idLabel}
                    value={item.credentialId}
                    onChange={(e) => updateItem(item.id, { credentialId: e.target.value })}
                    placeholder={idPlaceholder}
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
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
