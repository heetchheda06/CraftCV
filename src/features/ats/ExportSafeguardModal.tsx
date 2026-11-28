import { AlertTriangle, Download, ShieldCheck, X } from 'lucide-react';
import type { AtsAnalysisReport } from './types';

interface ExportSafeguardModalProps {
  open: boolean;
  report: AtsAnalysisReport;
  onFixNow: () => void;
  onExportAnyway: () => void;
  onClose: () => void;
}

export function ExportSafeguardModal({
  open,
  report,
  onFixNow,
  onExportAnyway,
  onClose,
}: ExportSafeguardModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div
        role="dialog"
        aria-label="ATS pre-export check warning"
        className="w-full max-w-md overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-950"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              <AlertTriangle className="h-4 w-4" />
            </span>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                ATS Score Is {report.overallScore}/100 (Est.)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                A few quick fixes can boost automated screening results
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close warning"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 p-5">
          {report.topFixes.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Top Issues Detected
              </p>
              <ul className="space-y-1.5">
                {report.topFixes.slice(0, 3).map((fix) => (
                  <li
                    key={fix.id}
                    className="rounded-xl border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
                  >
                    <p className="font-semibold">
                      {fix.label} (+{fix.potentialGain} pts)
                    </p>
                    <p className="mt-0.5 text-[11px] opacity-90">{fix.message}</p>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onExportAnyway}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <Download className="h-3.5 w-3.5" />
              Export anyway
            </button>
            <button
              type="button"
              onClick={onFixNow}
              className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
            >
              <ShieldCheck className="h-3.5 w-3.5" />
              Fix now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
