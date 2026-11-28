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
import { Eye, EyeOff, GripVertical, RotateCcw, X } from 'lucide-react';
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
      className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs ${
        isDragging
          ? 'z-10 border-indigo-500 bg-indigo-50 shadow-md dark:bg-indigo-950/60'
          : isHidden
            ? 'border-slate-200/70 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-500'
            : 'border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200'
      }`}
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="cursor-grab touch-none rounded p-0.5 text-slate-400 hover:text-slate-700 active:cursor-grabbing dark:hover:text-slate-200"
          aria-label={`Reorder ${SECTION_LABELS[id]}`}
          {...attributes}
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <span className={`font-medium ${isHidden ? 'line-through' : ''}`}>
          {SECTION_LABELS[id]}
        </span>
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-label={isHidden ? `Show ${SECTION_LABELS[id]}` : `Hide ${SECTION_LABELS[id]}`}
        className={`rounded-lg p-1.5 transition ${
          isHidden
            ? 'text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800'
            : 'text-teal-600 hover:bg-teal-50 dark:text-teal-400 dark:hover:bg-teal-950/40'
        }`}
      >
        {isHidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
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
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  if (!open) return null;

  const { customization } = activeResume;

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
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/40 backdrop-blur-xs">
      <div
        role="dialog"
        aria-label="Customize resume layout and typography"
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Customize Appearance &amp; Layout
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Changes apply live without touching your content
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={resetDesign}
              title="Reset formatting to domain defaults"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close customize panel"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="custom-scrollbar flex-1 space-y-6 overflow-y-auto p-5">
          {/* Accent Color */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Accent Color
              </h3>
              <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                <span>Custom:</span>
                <input
                  type="color"
                  value={customization.accentColor}
                  onChange={(e) => updateCustomization({ accentColor: e.target.value })}
                  className="h-6 w-8 cursor-pointer rounded border border-slate-300 bg-transparent p-0"
                />
              </label>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {PALETTE_PRESETS.map((pal) => {
                const selected =
                  customization.accentColor.toLowerCase() === pal.hex.toLowerCase();
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => updateCustomization({ accentColor: pal.hex })}
                    className={`flex items-center gap-2 rounded-xl border p-2 text-left text-[11px] font-medium transition ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/70 text-slate-900 ring-1 ring-indigo-600 dark:bg-indigo-950/50 dark:text-white'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:text-slate-300 dark:hover:bg-slate-900'
                    }`}
                  >
                    <span
                      className="h-4 w-4 shrink-0 rounded-full border border-black/10"
                      style={{ backgroundColor: pal.hex }}
                    />
                    <span className="truncate">{pal.name.split(' ')[1] || pal.name}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Font Pairing */}
          <section className="space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Font Pairing ({FONT_PAIRINGS.length} Options)
            </h3>
            <div className="grid gap-2">
              {FONT_PAIRINGS.map((pair) => {
                const selected = customization.fontPairing === pair.id;
                return (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => updateCustomization({ fontPairing: pair.id as FontPairingId })}
                    className={`rounded-xl border px-3 py-2.5 text-left transition ${
                      selected
                        ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600 dark:bg-indigo-950/40'
                        : 'border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-900'
                    }`}
                  >
                    <p
                      className="text-sm font-semibold text-slate-900 dark:text-white"
                      style={{ fontFamily: pair.headingFont }}
                    >
                      {pair.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {pair.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Typography & Spacing */}
          <section className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Font Size
              </label>
              <select
                value={customization.fontSize}
                onChange={(e) =>
                  updateCustomization({ fontSize: e.target.value as FontSizeOption })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {(Object.keys(FONT_SIZE_SCALES) as FontSizeOption[]).map((k) => (
                  <option key={k} value={k}>
                    {FONT_SIZE_SCALES[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Line Spacing
              </label>
              <select
                value={customization.lineSpacing}
                onChange={(e) =>
                  updateCustomization({ lineSpacing: e.target.value as LineSpacingOption })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {(Object.keys(LINE_SPACING_SCALES) as LineSpacingOption[]).map((k) => (
                  <option key={k} value={k}>
                    {LINE_SPACING_SCALES[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Page Margins
              </label>
              <select
                value={customization.margins}
                onChange={(e) =>
                  updateCustomization({ margins: e.target.value as MarginOption })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {(Object.keys(MARGIN_SCALES) as MarginOption[]).map((k) => (
                  <option key={k} value={k}>
                    {MARGIN_SCALES[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Paper Size
              </label>
              <select
                value={customization.pageSize}
                onChange={(e) =>
                  updateCustomization({ pageSize: e.target.value as PageSizeOption })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {(Object.keys(PAGE_DIMENSIONS) as PageSizeOption[]).map((k) => (
                  <option key={k} value={k}>
                    {PAGE_DIMENSIONS[k].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Date Format
              </label>
              <select
                value={customization.dateFormat}
                onChange={(e) =>
                  updateCustomization({ dateFormat: e.target.value as DateFormatOption })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {DATE_FORMAT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label} ({opt.example})
                  </option>
                ))}
              </select>
            </div>
          </section>

          {/* Drag-and-drop Section Reordering & Visibility */}
          <section className="space-y-2.5">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Section Order &amp; Visibility
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Drag handles to reorder sections, or click the eye icon to show/hide.
              </p>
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
      </div>
    </div>
  );
}
