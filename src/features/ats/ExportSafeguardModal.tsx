import { AlertTriangle, Download, ShieldCheck } from 'lucide-react';
import { Button, Modal } from '../../components/ui';
import { COPY } from '../../content/copy';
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
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={
        <span className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-control bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4" />
          </span>
          {COPY.jobReady.exportSafeguard.title(report.overallScore)}
        </span>
      }
      subtitle={COPY.jobReady.exportSafeguard.subtitle}
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button
            variant="secondary"
            size="sm"
            onClick={onExportAnyway}
          >
            <Download className="h-3.5 w-3.5" />
            {COPY.jobReady.exportSafeguard.downloadAnyway}
          </Button>
          <Button
            variant="primary"
            size="sm"
            onClick={onFixNow}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            {COPY.jobReady.exportSafeguard.fixNow}
          </Button>
        </>
      }
    >
      {report.topFixes.length > 0 && (
        <div className="space-y-2">
          <p className="text-[12px] font-medium text-ink-muted">
            {COPY.jobReady.exportSafeguard.topIssues}
          </p>
          <ul className="space-y-1.5">
            {report.topFixes.slice(0, 3).map((fix) => (
              <li
                key={fix.id}
                className="rounded-control border border-amber-200/80 bg-amber-50/70 px-3 py-2 text-xs text-amber-950 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200"
              >
                <p className="font-medium">
                  {fix.label} (+{fix.potentialGain} pts)
                </p>
                <p className="mt-0.5 text-[11px] opacity-90">{fix.message}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Modal>
  );
}
