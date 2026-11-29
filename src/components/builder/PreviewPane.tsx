import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Maximize2,
  ShieldCheck,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import { PAGE_DIMENSIONS } from '../../data/customizationOptions';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import { HighlightKeywordsProvider } from '../templates/shared/SectionRenderers';
import { TemplateRenderer } from '../templates/TemplateRenderer';

interface PreviewPaneProps {
  printRef: React.RefObject<HTMLDivElement | null>;
  onOpenTemplates: () => void;
  onOpenCustomize: () => void;
  onOpenAtsCheck: () => void;
  atsScore: number;
  highlightedTerms: string[];
}

interface PageSlice {
  top: number;
  height: number;
}

const SHEET_TOP_PAD_PX = 36;
const SHEET_BOTTOM_PAD_PX = 36;

/**
 * Computes clean, non-splitting page slices so section headings never sit
 * orphaned at the bottom of a page and entry blocks aren't sliced mid-text.
 */
function computeSmartPageSlices(
  container: HTMLElement,
  pageHeight: number
): PageSlice[] {
  const totalHeight = container.scrollHeight;
  if (totalHeight <= pageHeight) {
    return [{ top: 0, height: totalHeight }];
  }

  const rootRect = container.getBoundingClientRect();
  const units: Array<{ top: number; bottom: number }> = [];

  // Pair every section heading with its first content item so headings never orphan
  const sections = container.querySelectorAll('section');
  const handledHeadings = new Set<Element>();

  sections.forEach((sec) => {
    const heading = sec.querySelector('.resume-section-heading');
    if (heading) {
      handledHeadings.add(heading);
      const headingRect = heading.getBoundingClientRect();
      const firstContent =
        sec.querySelector('.resume-entry-block') ??
        sec.querySelector('li') ??
        sec.querySelector('p');
      const bottomRect = firstContent ? firstContent.getBoundingClientRect() : headingRect;
      units.push({
        top: Math.max(0, headingRect.top - rootRect.top),
        bottom: Math.max(0, Math.max(headingRect.bottom, bottomRect.bottom) - rootRect.top),
      });
    }
  });

  // Add individual entry blocks and standalone list items / paragraphs for clean breaks
  const atomicNodes = container.querySelectorAll(
    'header, .resume-entry-block, section li, section p'
  );
  atomicNodes.forEach((node) => {
    if (handledHeadings.has(node)) return;
    // Skip paragraphs/items already enclosed by a .resume-entry-block
    if (
      (node.tagName === 'P' || node.tagName === 'LI') &&
      node.closest('.resume-entry-block')
    ) {
      return;
    }
    const rect = node.getBoundingClientRect();
    if (rect.height <= 0) return;
    units.push({
      top: Math.max(0, rect.top - rootRect.top),
      bottom: Math.max(0, rect.bottom - rootRect.top),
    });
  });

  units.sort((a, b) => a.top - b.top || a.bottom - b.bottom);

  const slices: PageSlice[] = [];
  let sliceStart = 0;
  let maxSliceBottom = pageHeight - SHEET_BOTTOM_PAD_PX;
  const subsequentUsableHeight = pageHeight - SHEET_TOP_PAD_PX - SHEET_BOTTOM_PAD_PX;

  for (const unit of units) {
    // Only consider breaking before units that start below the current page start
    if (unit.top <= sliceStart + 28) continue;

    if (unit.bottom > maxSliceBottom) {
      const breakY = Math.max(sliceStart + 1, Math.floor(unit.top) - 2);
      slices.push({
        top: sliceStart,
        height: breakY - sliceStart,
      });
      sliceStart = breakY;
      maxSliceBottom = sliceStart + subsequentUsableHeight;
    }
  }

  // Fallback guard if remaining content still exceeds one page without unit breaks
  while (totalHeight - sliceStart > (slices.length === 0 ? pageHeight : pageHeight - SHEET_TOP_PAD_PX)) {
    const capacity = slices.length === 0 ? pageHeight - SHEET_BOTTOM_PAD_PX : subsequentUsableHeight;
    slices.push({
      top: sliceStart,
      height: capacity,
    });
    sliceStart += capacity;
  }

  if (sliceStart < totalHeight || slices.length === 0) {
    slices.push({
      top: sliceStart,
      height: Math.max(1, totalHeight - sliceStart),
    });
  }

  return slices;
}

export function PreviewPane({
  printRef,
  onOpenTemplates,
  onOpenCustomize,
  onOpenAtsCheck,
  atsScore,
  highlightedTerms,
}: PreviewPaneProps) {
  const activeResume = useActiveResume();
  const setDocumentMode = useResumeStore((s) => s.setDocumentMode);
  const setAtsPageCount = useResumeStore((s) => s.setAtsPageCount);
  const highlightMatchedKeywords = useResumeStore((s) => s.highlightMatchedKeywords);
  const { customization, data, mode } = activeResume;
  const pageDims = PAGE_DIMENSIONS[customization.pageSize];

  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);

  const [autoFitScale, setAutoFitScale] = useState(0.68);
  const [zoomMode, setZoomMode] = useState<'fit' | number>('fit');
  const [pageSlices, setPageSlices] = useState<PageSlice[]>([
    { top: 0, height: pageDims.heightPx },
  ]);

  // Measure container width for Fit-to-Width scale
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateFit = () => {
      const availableWidth = Math.max(280, el.clientWidth - 48);
      const scale = Math.min(1.05, Math.max(0.32, availableWidth / pageDims.widthPx));
      setAutoFitScale(Math.round(scale * 100) / 100);
    };

    updateFit();
    const observer = new ResizeObserver(updateFit);
    observer.observe(el);
    return () => observer.disconnect();
  }, [pageDims.widthPx]);

  // Compute smart page slices so headings & entries never split awkwardly
  useLayoutEffect(() => {
    const el = measureRef.current;
    if (!el) return;

    const measure = () => {
      setPageSlices(computeSmartPageSlices(el, pageDims.heightPx));
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [data, customization, mode, pageDims.heightPx, pageDims.widthPx]);

  const pageCount = pageSlices.length;
  useEffect(() => {
    setAtsPageCount(pageCount);
  }, [pageCount, setAtsPageCount]);
  const effectiveScale = zoomMode === 'fit' ? autoFitScale : zoomMode;
  const zoomPercent = Math.round(effectiveScale * 100);

  const stepZoom = (delta: number) => {
    const next = Math.min(1.4, Math.max(0.35, Math.round((effectiveScale + delta) * 100) / 100));
    setZoomMode(next);
  };

  return (
    <div className="relative flex h-full flex-col bg-gradient-to-br from-slate-100/80 via-indigo-50/40 to-violet-100/50 dark:from-slate-950 dark:via-indigo-950/35 dark:to-slate-950">
      {/* Floating Glass Pill Toolbar */}
      <div className="px-4 pt-3 pb-1">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-white/75 bg-white/75 px-3.5 py-2 shadow-[0_10px_30px_-14px_rgba(79,70,229,0.2)] backdrop-blur-xl dark:border-white/10 dark:bg-white/5">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenTemplates}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 px-2.5 text-[12px] font-medium text-slate-700 hover:bg-indigo-50/80 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
            >
              {COPY.preview.designs}
            </button>
            <button
              type="button"
              onClick={onOpenCustomize}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 px-2.5 text-[12px] font-medium text-slate-700 hover:bg-indigo-50/80 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
            >
              <SlidersHorizontal size={14} strokeWidth={1.6} />
              {COPY.preview.style}
            </button>
            <button
              type="button"
              onClick={onOpenAtsCheck}
              className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 px-2.5 text-[12px] font-medium text-slate-700 hover:bg-indigo-50/80 hover:text-indigo-700 dark:border-white/10 dark:bg-white/5 dark:text-slate-200 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
            >
              <ShieldCheck size={14} strokeWidth={1.7} className="text-indigo-600 dark:text-indigo-400" />
              {COPY.preview.jobReady(atsScore)}
            </button>
            <span className="hidden text-slate-300 dark:text-slate-600 sm:inline">·</span>
            <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[11.5px] font-medium text-slate-600 dark:bg-white/5 dark:text-slate-300">
              {COPY.preview.pageCount(pageCount, customization.pageSize.toUpperCase())}
            </span>
          </div>

          {/* Zoom controls */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => stepZoom(-0.1)}
              aria-label={COPY.preview.zoomOut}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
            >
              <ZoomOut size={15} strokeWidth={1.6} />
            </button>
            <span className="min-w-[44px] text-center text-[12px] font-semibold text-slate-700 dark:text-slate-200">
              {zoomPercent}%
            </span>
            <button
              type="button"
              onClick={() => stepZoom(0.1)}
              aria-label={COPY.preview.zoomIn}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-slate-600 hover:bg-white hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
            >
              <ZoomIn size={15} strokeWidth={1.6} />
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('fit')}
              className={`ml-0.5 inline-flex h-8 items-center gap-1 rounded-xl px-2.5 text-[12px] font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 ${
                zoomMode === 'fit'
                  ? 'border border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/20 dark:text-indigo-300'
                  : 'text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              <Maximize2 size={12} strokeWidth={1.75} />
              {COPY.preview.fit}
            </button>
          </div>
        </div>
      </div>

      {/* 1-Page Resume Mode overflow reminder */}
      {mode === 'resume' && pageCount > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/80 bg-amber-50/70 px-4 py-2 text-[12px] text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} strokeWidth={1.5} className="shrink-0 text-amber-600 dark:text-amber-400" />
            <span>{COPY.preview.overflowWarning(pageCount)}</span>
          </div>
          <button
            type="button"
            onClick={() => setDocumentMode('cv')}
            className="ui-transition rounded-control border border-amber-300 bg-white px-2.5 py-1 text-[12px] font-medium text-amber-800 hover:bg-amber-100/60 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-200 cursor-pointer"
          >
            {COPY.preview.switchToCv}
          </button>
        </div>
      )}

      {/* Paginated Live Preview Canvas with faint dot grid (always print-white paper!) */}
      <div
        ref={containerRef}
        className="custom-scrollbar relative flex-1 overflow-auto p-6"
        style={{
          backgroundImage:
            'radial-gradient(rgba(99, 102, 241, 0.14) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        {/* Live preview corner chip */}
        <div className="mb-4 flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/75 px-3 py-1 text-[11.5px] font-medium text-slate-700 shadow-2xs backdrop-blur-md dark:border-white/10 dark:bg-white/5 dark:text-slate-200">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            Live preview
          </span>
          {!data.personalInfo.fullName?.trim() && (
            <span className="animate-[shimmer_2.2s_ease-in-out_infinite] rounded-full border border-indigo-200/80 bg-indigo-50/85 px-3 py-1 text-[11.5px] font-medium text-indigo-700 dark:border-indigo-400/30 dark:bg-indigo-500/15 dark:text-indigo-300">
              Start typing on the left
            </span>
          )}
        </div>

        <div className="mx-auto flex flex-col items-center gap-6">
          {pageSlices.map((slice, pageIdx) => {
            const topInset = pageIdx === 0 ? 0 : SHEET_TOP_PAD_PX;
            const maxVisibleHeight = Math.max(
              1,
              Math.min(slice.height, pageDims.heightPx - topInset - (pageIdx === pageCount - 1 ? 0 : SHEET_BOTTOM_PAD_PX))
            );
            return (
              <div key={pageIdx} className="flex flex-col items-center gap-1.5">
                {/* Scaled paper sheet wrapper (flat & crisp, layered colored shadow + subtle hover lift) */}
                <div
                  className="overflow-hidden rounded-[4px] bg-white shadow-[0_30px_60px_-20px_rgba(99,102,241,0.35)] ring-1 ring-black/8 transition-transform duration-200 hover:-translate-y-0.5"
                  style={{
                    width: `${pageDims.widthPx * effectiveScale}px`,
                    height: `${pageDims.heightPx * effectiveScale}px`,
                  }}
                >
                  <div
                    className="origin-top-left bg-white text-slate-900"
                    style={{
                      width: `${pageDims.widthPx}px`,
                      height: `${pageDims.heightPx}px`,
                      transform: `scale(${effectiveScale})`,
                      paddingTop: `${topInset}px`,
                      boxSizing: 'border-box',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        height: `${maxVisibleHeight}px`,
                        overflow: 'hidden',
                      }}
                    >
                      <div
                        style={{
                          transform: `translateY(-${slice.top}px)`,
                        }}
                      >
                        <HighlightKeywordsProvider
                          terms={highlightMatchedKeywords ? highlightedTerms : []}
                        >
                          <TemplateRenderer data={data} customization={customization} mode={mode} />
                        </HighlightKeywordsProvider>
                      </div>
                    </div>
                  </div>
                </div>
                <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                  {COPY.preview.pageOf(pageIdx + 1, pageCount)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Off-screen natural-flow measurement & react-to-print selectable-text container */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 opacity-0"
      >
        <div
          ref={(node) => {
            measureRef.current = node;
            if (printRef && 'current' in printRef) {
              (printRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
            }
          }}
          className="resume-print-root bg-white text-slate-900"
          style={{
            width: `${pageDims.widthPx}px`,
            minHeight: `${pageDims.heightPx}px`,
          }}
        >
          <style>{`
            @media print {
              @page {
                size: ${pageDims.cssSize};
                margin: 10mm 0;
              }
              @page :first {
                margin-top: 0;
              }
            }
          `}</style>
          <TemplateRenderer data={data} customization={customization} mode={mode} />
        </div>
      </div>
    </div>
  );
}
