import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  Download,
  FileImage,
  FileText,
  FileType2,
  Loader2,
  Printer,
  Share2,
  Upload,
} from 'lucide-react';
import { COPY } from '../../content/copy';
import { PAGE_DIMENSIONS } from '../../data/customizationOptions';
import { useActiveResume, useResumeStore } from '../../store/useResumeStore';
import type { PageSizeOption } from '../../types/resume';
import { exportResumeAsJson } from '../../utils/exportJson';
import { Button } from '../../components/ui';
import { downloadDocx } from './docx';
import { downloadPngPages, downloadShareImage } from './image';
import { downloadPlainText } from './txt';

interface DownloadMenuProps {
  printRef: React.RefObject<HTMLDivElement | null>;
  onDownloadPdf: () => void;
  onOpenPrintView: () => void;
  onTriggerBackupUpload: () => void;
  pageCount: number;
}

export function DownloadMenu({
  printRef,
  onDownloadPdf,
  onOpenPrintView,
  onTriggerBackupUpload,
  pageCount,
}: DownloadMenuProps) {
  const activeResume = useActiveResume();
  const updateCustomization = useResumeStore((s) => s.updateCustomization);

  const defaultFileTitle = `${
    activeResume.data.personalInfo.fullName?.trim() || activeResume.name || COPY.brand
  } - ${activeResume.mode === 'cv' ? 'CV' : 'Resume'}`;

  const [open, setOpen] = useState(false);
  const [fileName, setFileName] = useState(defaultFileTitle);
  const [busyFormat, setBusyFormat] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setFileName(defaultFileTitle);
  }, [defaultFileTitle]);

  const showSuccess = (msg = COPY.download.readyToast) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const runAction = async (key: string, fn: () => Promise<void> | void) => {
    setBusyFormat(key);
    setErrorMsg(null);
    try {
      await fn();
      setOpen(false);
      showSuccess();
    } catch {
      setErrorMsg(COPY.download.errorToast);
    } finally {
      setBusyFormat(null);
    }
  };

  const hasPhoto = Boolean(activeResume.data.personalInfo.photoDataUrl);

  return (
    <div className="relative flex items-center gap-1 pl-1">
      <Button
        variant="primary"
        size="sm"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        {busyFormat ? (
          <Loader2 size={15} strokeWidth={1.5} className="animate-spin" />
        ) : (
          <Download size={15} strokeWidth={1.5} />
        )}
        <span className="hidden sm:inline">
          {busyFormat ? COPY.download.preparing : COPY.download.button}
        </span>
        <span className="sm:hidden">{COPY.download.buttonShort}</span>
        <ChevronDown size={13} strokeWidth={1.5} className="opacity-80" />
      </Button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full z-30 mt-1.5 w-80 rounded-card border border-hairline bg-canvas-surface p-3.5 shadow-lg space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-ink-primary">
                {COPY.download.title}
              </p>
            </div>

            {pageCount > 2 && (
              <div className="flex items-start gap-2 rounded-control border border-amber-200/80 bg-amber-50/70 px-2.5 py-2 text-[12px] text-amber-800 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
                <AlertTriangle size={14} strokeWidth={1.5} className="mt-0.5 shrink-0" />
                <span>{COPY.download.longNote(pageCount)}</span>
              </div>
            )}

            {/* File name & options */}
            <div className="space-y-2 border-b border-hairline pb-3">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-ink-muted">
                  {COPY.download.fileName}
                </label>
                <input
                  type="text"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  className="h-8 w-full rounded-control border border-hairline bg-canvas-page px-2.5 text-[12px] text-ink-primary focus:border-accent focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[12px] text-ink-secondary">{COPY.download.paperSize}</span>
                <div className="grid grid-cols-2 gap-1 rounded-control border border-hairline bg-canvas-subtle p-0.5">
                  {(Object.keys(PAGE_DIMENSIONS) as PageSizeOption[]).map((sizeKey) => (
                    <button
                      key={sizeKey}
                      type="button"
                      onClick={() => updateCustomization({ pageSize: sizeKey })}
                      className={`rounded-[6px] px-2.5 py-1 text-[11px] font-medium cursor-pointer ${
                        activeResume.customization.pageSize === sizeKey
                          ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                          : 'text-ink-muted hover:text-ink-primary'
                      }`}
                    >
                      {sizeKey === 'a4' ? 'A4' : 'US Letter'}
                    </button>
                  ))}
                </div>
              </div>

              {hasPhoto && (
                <label className="flex cursor-pointer items-center justify-between text-[12px] text-ink-secondary">
                  <span>{COPY.download.includePhoto}</span>
                  <input
                    type="checkbox"
                    checked={activeResume.customization.showPhoto}
                    onChange={(e) => updateCustomization({ showPhoto: e.target.checked })}
                    className="h-3.5 w-3.5 rounded border-hairline accent-indigo-600"
                  />
                </label>
              )}
            </div>

            {/* Format buttons */}
            <div className="space-y-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onDownloadPdf();
                }}
                className="ui-transition flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left hover:bg-canvas-subtle cursor-pointer"
              >
                <FileText size={16} strokeWidth={1.5} className="text-accent shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink-primary">
                    {COPY.download.formats.pdf.label}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {COPY.download.formats.pdf.desc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(busyFormat)}
                onClick={() => runAction('docx', () => downloadDocx(activeResume, fileName))}
                className="ui-transition flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left hover:bg-canvas-subtle cursor-pointer disabled:opacity-60"
              >
                <FileType2 size={16} strokeWidth={1.5} className="text-indigo-500 shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink-primary">
                    {COPY.download.formats.docx.label}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {COPY.download.formats.docx.desc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(busyFormat)}
                onClick={() => runAction('txt', () => downloadPlainText(activeResume, fileName))}
                className="ui-transition flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left hover:bg-canvas-subtle cursor-pointer disabled:opacity-60"
              >
                <FileText size={16} strokeWidth={1.5} className="text-ink-secondary shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink-primary">
                    {COPY.download.formats.txt.label}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {COPY.download.formats.txt.desc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(busyFormat)}
                onClick={() =>
                  runAction('png', () => downloadPngPages(printRef.current, fileName))
                }
                className="ui-transition flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left hover:bg-canvas-subtle cursor-pointer disabled:opacity-60"
              >
                <FileImage size={16} strokeWidth={1.5} className="text-teal-500 shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink-primary">
                    {COPY.download.formats.png.label}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {COPY.download.formats.png.desc}
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={Boolean(busyFormat)}
                onClick={() =>
                  runAction('share', () =>
                    downloadShareImage(
                      printRef.current,
                      fileName,
                      activeResume.data.personalInfo.fullName || activeResume.name
                    )
                  )
                }
                className="ui-transition flex w-full items-center gap-2.5 rounded-control px-2.5 py-2 text-left hover:bg-canvas-subtle cursor-pointer disabled:opacity-60"
              >
                <Share2 size={16} strokeWidth={1.5} className="text-ink-secondary shrink-0" />
                <div>
                  <p className="text-[13px] font-medium text-ink-primary">
                    {COPY.download.formats.share.label}
                  </p>
                  <p className="text-[11px] text-ink-muted">
                    {COPY.download.formats.share.desc}
                  </p>
                </div>
              </button>
            </div>

            {errorMsg && (
              <p className="rounded-control bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700 dark:bg-red-950/40 dark:text-red-300">
                {errorMsg}
              </p>
            )}

            {/* Secondary print & backup actions */}
            <div className="flex items-center justify-between border-t border-hairline pt-2.5 text-[12px] text-ink-muted">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  onOpenPrintView();
                }}
                className="inline-flex items-center gap-1 hover:text-ink-primary cursor-pointer"
              >
                <Printer size={13} strokeWidth={1.5} />
                {COPY.toolbar.printCopy}
              </button>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    exportResumeAsJson(activeResume);
                    setOpen(false);
                  }}
                  className="hover:text-ink-primary cursor-pointer"
                >
                  {COPY.toolbar.downloadBackup}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onTriggerBackupUpload();
                  }}
                  className="inline-flex items-center gap-1 hover:text-ink-primary cursor-pointer"
                >
                  <Upload size={12} strokeWidth={1.5} />
                  {COPY.common.upload}
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {toast && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-card border border-teal-200 bg-canvas-surface px-4 py-2.5 text-[13px] font-medium text-ink-primary shadow-lg dark:border-teal-800"
        >
          <CheckCircle2 size={16} strokeWidth={1.75} className="text-teal-500" />
          {toast}
        </div>
      )}
    </div>
  );
}
