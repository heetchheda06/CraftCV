import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Maximize2,
  ShieldCheck,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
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
    <div className="flex h-full flex-col bg-slate-200/70 dark:bg-slate-950">
      {/* Preview control strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-4 py-2 backdrop-blur-xs dark:border-slate-800 dark:bg-slate-900/95">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenTemplates}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Templates
          </button>
          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50/60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
            Customize
          </button>
          <button
            type="button"
            onClick={onOpenAtsCheck}
            className="inline-flex items-center gap-1.5 rounded-lg border border-teal-200 bg-teal-50/70 px-2.5 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/40 dark:text-teal-300"
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            ATS Check ({atsScore})
          </button>
          <span className="hidden text-xs text-slate-400 sm:inline">·</span>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {pageCount} {pageCount === 1 ? 'page' : 'pages'} ({customization.pageSize.toUpperCase()})
          </span>
        </div>

        {/* Zoom controls */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => stepZoom(-0.1)}
            aria-label="Zoom out"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="min-w-[46px] text-center text-xs font-semibold text-slate-700 dark:text-slate-200">
            {zoomPercent}%
          </span>
          <button
            type="button"
            onClick={() => stepZoom(0.1)}
            aria-label="Zoom in"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setZoomMode('fit')}
            className={`ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium ${
              zoomMode === 'fit'
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            <Maximize2 className="h-3 w-3" />
            Fit
          </button>
        </div>
      </div>

      {/* 1-Page Resume Mode overflow reminder */}
      {mode === 'resume' && pageCount > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/50 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              <strong>1-Page Resume Mode:</strong> Content currently spans {pageCount} pages. Trim bullets/margins or switch to multi-page CV mode.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDocumentMode('cv')}
            className="rounded-md bg-amber-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-amber-700"
          >
            Switch to CV Mode
          </button>
        </div>
      )}

      {/* Paginated Live Preview Canvas (always print-white paper!) */}
      <div
        ref={containerRef}
        className="custom-scrollbar flex-1 overflow-auto p-6"
      >
        <div className="mx-auto flex flex-col items-center gap-6">
          {pageSlices.map((slice, pageIdx) => {
            const topInset = pageIdx === 0 ? 0 : SHEET_TOP_PAD_PX;
            const maxVisibleHeight = Math.max(
              1,
              Math.min(slice.height, pageDims.heightPx - topInset - (pageIdx === pageCount - 1 ? 0 : SHEET_BOTTOM_PAD_PX))
            );
            return (
              <div key={pageIdx} className="flex flex-col items-center gap-1.5">
                {/* Scaled paper sheet wrapper */}
                <div
                  className="overflow-hidden rounded-sm bg-white shadow-lg ring-1 ring-slate-900/10"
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
                  Page {pageIdx + 1} of {pageCount}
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
