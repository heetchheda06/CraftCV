import { useState } from 'react';
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, Eye, EyeOff, GripVertical, HelpCircle, RotateCcw } from 'lucide-react';
import { COPY } from '../../content/copy';
import {
  DATE_FORMAT_OPTIONS,
  FONT_PAIRINGS,
  FONT_SIZE_SCALES,
  LINE_SPACING_SCALES,
  MARGIN_SCALES,
  PAGE_DIMENSIONS,
  PALETTE_PRESETS,
  SECTION_LABELS,
} from '../../data/customizationOptions';
import { createDefaultCustomization } from '../../data/sampleResumes';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type {
  DateFormatOption,
  FontPairingId,
  FontSizeOption,
  LineSpacingOption,
  MarginOption,
  OrderableSectionKey,
  PageSizeOption,
} from '../../types/resume';
import { Button, Drawer, Select } from '../ui';

function SortableSectionRow({
  id,
  isHidden,
  onToggle,
}: {
  id: OrderableSectionKey;
  isHidden: boolean;
  onToggle: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`ui-transition flex items-center justify-between gap-2 rounded-control border px-2.5 py-1.5 text-[13px] ${
        isDragging
          ? 'z-10 border-accent bg-accent-tint shadow-sm'
          : isHidden
            ? 'border-hairline bg-canvas-subtle/60 text-ink-muted'
            : 'border-hairline bg-canvas-surface text-ink-primary'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <button
          type="button"
          className="cursor-grab touch-none rounded p-0.5 text-ink-muted hover:text-ink-primary active:cursor-grabbing"
          aria-label={COPY.style.moveAria(SECTION_LABELS[id])}
          {...attributes}
          {...listeners}
        >
          <GripVertical size={15} strokeWidth={1.5} />
        </button>
        <span className={`truncate ${isHidden ? 'line-through' : ''}`}>
          {SECTION_LABELS[id]}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={
          isHidden
            ? COPY.style.showAria(SECTION_LABELS[id])
            : COPY.style.hideAria(SECTION_LABELS[id])
        }
        className={`ui-transition rounded-control p-1.5 cursor-pointer ${
          isHidden
            ? 'text-ink-subtle hover:bg-canvas-subtle hover:text-ink-primary'
            : 'text-teal-600 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/30'
        }`}
      >
        {isHidden ? <EyeOff size={14} strokeWidth={1.5} /> : <Eye size={14} strokeWidth={1.5} />}
      </button>
    </div>
  );
}

interface CustomizePanelProps {
  open: boolean;
  onClose: () => void;
}

export function CustomizePanel({ open, onClose }: CustomizePanelProps) {
  const activeResume = useActiveResume();
  const updateCustomization = useResumeStore((s) => s.updateCustomization);
  const reorderSections = useResumeStore((s) => s.reorderSections);
  const toggleSectionVisibility = useResumeStore((s) => s.toggleSectionVisibility);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const { customization } = activeResume;
  const [moreOpen, setMoreOpen] = useState(false);

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = customization.sectionOrder.indexOf(active.id as OrderableSectionKey);
      const newIndex = customization.sectionOrder.indexOf(over.id as OrderableSectionKey);
      if (oldIndex !== -1 && newIndex !== -1) {
        reorderSections(arrayMove(customization.sectionOrder, oldIndex, newIndex));
      }
    }
  };

  const resetDesign = () => {
    const defaults = createDefaultCustomization(activeResume.domain);
    updateCustomization({
      ...defaults,
      templateId: customization.templateId,
    });
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={COPY.style.title}
      subtitle={COPY.style.subtitle}
      widthClass="w-full max-w-[400px]"
    >
      <div className="space-y-6">
        <div className="flex items-center justify-end">
          <Button variant="ghost" size="sm" onClick={resetDesign}>
            <RotateCcw size={13} strokeWidth={1.5} />
            {COPY.style.reset}
          </Button>
        </div>

        {/* Accent Color */}
        <section className="space-y-2.5 border-t border-hairline pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-[13px] font-medium text-ink-primary">{COPY.style.accentColor}</h3>
            <label className="inline-flex cursor-pointer items-center gap-1.5 text-[12px] text-ink-muted">
              <span>{COPY.style.customColor}</span>
              <input
                type="color"
                value={customization.accentColor}
                onChange={(e) => updateCustomization({ accentColor: e.target.value })}
                className="h-5 w-7 cursor-pointer rounded border border-hairline bg-transparent p-0"
              />
            </label>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {PALETTE_PRESETS.map((pal) => {
              const selected =
                customization.accentColor.toLowerCase() === pal.hex.toLowerCase();
              return (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() => updateCustomization({ accentColor: pal.hex })}
                  className={`ui-transition flex items-center gap-1.5 rounded-control border px-2 py-1.5 text-left text-[12px] cursor-pointer ${
                    selected
                      ? 'border-accent bg-accent-tint/50 text-ink-primary font-medium'
                      : 'border-hairline text-ink-secondary hover:bg-canvas-subtle'
                  }`}
                >
                  <span
                    className="h-3 w-3 shrink-0 rounded-full border border-black/10"
                    style={{ backgroundColor: pal.hex }}
                  />
                  <span className="truncate">{pal.name.split(' ')[1] || pal.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Font Pairing */}
        <section className="space-y-2 border-t border-hairline pt-4">
          <h3 className="text-[13px] font-medium text-ink-primary">{COPY.style.fontPairing}</h3>
          <div className="grid gap-1.5">
            {FONT_PAIRINGS.slice(0, 4).map((pair) => {
              const selected = customization.fontPairing === pair.id;
              return (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => updateCustomization({ fontPairing: pair.id as FontPairingId })}
                  className={`ui-transition rounded-control border px-3 py-2 text-left cursor-pointer ${
                    selected
                      ? 'border-accent bg-accent-tint/40'
                      : 'border-hairline hover:bg-canvas-subtle'
                  }`}
                >
                  <p
                    className="text-[13px] font-medium text-ink-primary"
                    style={{ fontFamily: pair.headingFont }}
                  >
                    {pair.label}
                  </p>
                  <p className="text-[12px] text-ink-muted">{pair.description}</p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Text size */}
        <section className="border-t border-hairline pt-4">
          <Select
            label={COPY.style.fontSize}
            value={customization.fontSize}
            onChange={(e) =>
              updateCustomization({ fontSize: e.target.value as FontSizeOption })
            }
          >
            {(Object.keys(FONT_SIZE_SCALES) as FontSizeOption[]).map((k) => (
              <option key={k} value={k}>
                {FONT_SIZE_SCALES[k].label}
              </option>
            ))}
          </Select>
        </section>

        {/* More options (collapsed by default) */}
        <section className="border-t border-hairline pt-4">
          <button
            type="button"
            onClick={() => setMoreOpen((prev) => !prev)}
            aria-expanded={moreOpen}
            className="flex w-full items-center justify-between text-left cursor-pointer"
          >
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-ink-primary">
              {COPY.style.moreOptions}
              <span title={COPY.style.moreOptionsHelp} className="text-ink-muted">
                <HelpCircle size={13} strokeWidth={1.5} />
              </span>
            </span>
            <ChevronDown
              size={15}
              strokeWidth={1.5}
              className={`ui-transition text-ink-muted ${moreOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {moreOpen && (
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Select
                label={COPY.style.lineSpacing}
                value={customization.lineSpacing}
                onChange={(e) =>
                  updateCustomization({ lineSpacing: e.target.value as LineSpacingOption })
                }
              >
                {(Object.keys(LINE_SPACING_SCALES) as LineSpacingOption[]).map((k) => (
                  <option key={k} value={k}>
                    {LINE_SPACING_SCALES[k].label}
                  </option>
                ))}
              </Select>

              <Select
                label={COPY.style.margins}
                value={customization.margins}
                onChange={(e) =>
                  updateCustomization({ margins: e.target.value as MarginOption })
                }
              >
                {(Object.keys(MARGIN_SCALES) as MarginOption[]).map((k) => (
                  <option key={k} value={k}>
                    {MARGIN_SCALES[k].label}
                  </option>
                ))}
              </Select>

              <Select
                label={COPY.style.paperSize}
                value={customization.pageSize}
                onChange={(e) =>
                  updateCustomization({ pageSize: e.target.value as PageSizeOption })
                }
              >
                {(Object.keys(PAGE_DIMENSIONS) as PageSizeOption[]).map((k) => (
                  <option key={k} value={k}>
                    {PAGE_DIMENSIONS[k].label}
                  </option>
                ))}
              </Select>

              <Select
                label={COPY.style.dateFormat}
                value={customization.dateFormat}
                onChange={(e) =>
                  updateCustomization({ dateFormat: e.target.value as DateFormatOption })
                }
              >
                {DATE_FORMAT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} ({opt.example})
                  </option>
                ))}
              </Select>
            </div>
          )}
        </section>

        {/* Section Order & Visibility */}
        <section className="space-y-2 border-t border-hairline pt-4">
          <div className="flex items-center gap-1.5">
            <h3 className="text-[13px] font-medium text-ink-primary">{COPY.style.sectionOrder}</h3>
            <span title={COPY.style.sectionOrderHelp} className="text-ink-muted">
              <HelpCircle size={13} strokeWidth={1.5} />
            </span>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={customization.sectionOrder}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-1.5">
                {customization.sectionOrder.map((secKey) => (
                  <SortableSectionRow
                    key={secKey}
                    id={secKey}
                    isHidden={customization.hiddenSections.includes(secKey)}
                    onToggle={() => toggleSectionVisibility(secKey)}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </section>
      </div>
    </Drawer>
  );
}
