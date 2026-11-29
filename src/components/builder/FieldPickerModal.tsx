import { useState } from 'react';
import {
  Briefcase,
  Compass,
  Cpu,
  GraduationCap,
  Landmark,
  Palette,
  Scale,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Wrench,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import {
  buildResumeDataFromPack,
  getProfessionPack,
  PROFESSION_PACKS,
} from '../../data/packs';
import { createDefaultCustomization } from '../../data/sampleResumes';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { TemplateId } from '../../types/resume';
import { getTemplateDefinition } from '../templates/registry';
import { TemplateRenderer } from '../templates/TemplateRenderer';
import { Button, Modal } from '../ui';

const PACK_ICONS: Record<string, typeof Briefcase> = {
  Briefcase,
  Compass,
  Cpu,
  GraduationCap,
  Landmark,
  Palette,
  Scale,
  Sparkles,
  Stethoscope,
  TrendingUp,
  Wrench,
};

interface FieldPickerModalProps {
  open: boolean;
  onClose: () => void;
}

export function FieldPickerModal({ open, onClose }: FieldPickerModalProps) {
  const activeResume = useActiveResume();
  const applyProfessionPack = useResumeStore((s) => s.applyProfessionPack);

  const initialPack = getProfessionPack(activeResume.domain);
  const [selectedPackId, setSelectedPackId] = useState(initialPack.id);
  const selectedPack = getProfessionPack(selectedPackId);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(
    selectedPack.recommendedTemplate
  );

  const handleSelectPack = (packId: string) => {
    setSelectedPackId(packId);
    const pack = getProfessionPack(packId);
    setSelectedTemplate(pack.recommendedTemplate);
  };

  const handleApply = (useExample: boolean) => {
    applyProfessionPack(selectedPack.id, useExample, selectedTemplate);
    onClose();
  };

  const previewData = buildResumeDataFromPack(selectedPack);
  const previewCustomization = {
    ...createDefaultCustomization(selectedPack.domainId),
    templateId: selectedTemplate,
    accentColor: selectedPack.accentColor,
    sectionOrder: [...selectedPack.sectionOrder],
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={COPY.fieldPicker.title}
      subtitle={COPY.fieldPicker.subtitle}
      maxWidthClass="max-w-4xl"
    >
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: 12 Profession Icon Cards */}
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:col-span-7">
          {PROFESSION_PACKS.map((pack) => {
            const Icon = PACK_ICONS[pack.iconName] ?? Briefcase;
            const isSelected = pack.id === selectedPack.id;
            return (
              <button
                key={pack.id}
                type="button"
                onClick={() => handleSelectPack(pack.id)}
                className={`ui-transition flex flex-col items-start rounded-card border p-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                  isSelected
                    ? 'border-accent bg-accent-tint/40 ring-1 ring-accent'
                    : 'border-hairline bg-canvas-surface hover:border-hairline-strong hover:bg-canvas-subtle/50'
                }`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-control bg-accent-tint text-accent">
                  <Icon size={15} strokeWidth={1.5} />
                </span>
                <span className="mt-2 font-display text-[13px] font-semibold text-ink-primary leading-snug">
                  {pack.shortName}
                </span>
                <span className="mt-0.5 line-clamp-2 text-[11px] text-ink-muted leading-snug">
                  {pack.tagline}
                </span>
              </button>
            );
          })}
        </div>

        {/* Right: Pack Preview Thumbnail + Suggested Designs + Actions */}
        <div className="flex flex-col justify-between gap-4 rounded-card border border-hairline bg-canvas-subtle/50 p-4 lg:col-span-5">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-ink-primary">
                {selectedPack.name}
              </span>
              <span className="text-[11px] text-ink-muted">
                {COPY.fieldPicker.previewLabel}
              </span>
            </div>

            {/* Thumbnail Preview using pack sample content */}
            <div className="relative h-56 w-full overflow-hidden rounded-control border border-hairline bg-white">
              <div
                className="pointer-events-none origin-top-left bg-white"
                style={{
                  width: '794px',
                  height: '1123px',
                  transform: 'scale(0.36)',
                }}
              >
                <TemplateRenderer
                  data={previewData}
                  customization={previewCustomization}
                  mode={selectedPack.recommendedMode}
                />
              </div>
            </div>

            {/* 2+ Suggested Designs */}
            <div>
              <p className="mb-1.5 text-[12px] font-medium text-ink-secondary">
                {COPY.fieldPicker.designsLabel}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {selectedPack.recommendedTemplates.map((tplId) => {
                  const def = getTemplateDefinition(tplId);
                  const active = tplId === selectedTemplate;
                  return (
                    <button
                      key={tplId}
                      type="button"
                      onClick={() => setSelectedTemplate(tplId)}
                      className={`ui-transition rounded-control border px-2.5 py-1 text-[12px] font-medium cursor-pointer ${
                        active
                          ? 'border-accent bg-accent text-white'
                          : 'border-hairline bg-canvas-surface text-ink-secondary hover:bg-canvas-subtle'
                      }`}
                    >
                      {def.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 border-t border-hairline pt-3">
            <Button
              variant="secondary"
              size="md"
              className="flex-1"
              onClick={() => handleApply(false)}
            >
              {COPY.fieldPicker.startBlank}
            </Button>
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={() => handleApply(true)}
            >
              <Sparkles size={14} strokeWidth={1.5} />
              {COPY.fieldPicker.useExample}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
}
