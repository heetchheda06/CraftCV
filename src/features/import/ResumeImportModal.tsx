import { useRef, useState, type DragEvent } from 'react';
import { AlertTriangle, FileUp, Loader2, ScanText } from 'lucide-react';
import { COPY } from '../../content/copy';
import type { ResumeData } from '../../types/resume';
import { Button, Modal } from '../../components/ui';
import { extractTextWithOcr, readResumeFile } from './fileReader';
import { resumeTextToData } from './resumeTextToData';
import { ReviewScreen } from './ReviewScreen';

interface ResumeImportModalProps {
  open: boolean;
  onClose: () => void;
}

export function ResumeImportModal({ open, onClose }: ResumeImportModalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ocrLoading, setOcrLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanBuffer, setScanBuffer] = useState<ArrayBuffer | null>(null);
  const [detected, setDetected] = useState<Partial<ResumeData> | null>(null);

  const resetState = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setLoading(false);
    setOcrLoading(false);
    setError(null);
    setScanBuffer(null);
    setDetected(null);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const processFile = async (file: File) => {
    resetState();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setLoading(true);

    const res = await readResumeFile(file, ctrl.signal);
    setLoading(false);

    if (!res.ok) {
      if (res.error !== 'Cancelled') setError(res.error);
      return;
    }

    if (res.isLikelyScan) {
      setScanBuffer(res.buffer);
      return;
    }

    const parsed = resumeTextToData(res.text);
    setDetected(parsed);
  };

  const handleRunOcr = async () => {
    if (!scanBuffer) return;
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setOcrLoading(true);
    setError(null);

    try {
      const text = await extractTextWithOcr(scanBuffer, ctrl.signal);
      setScanBuffer(null);
      setDetected(resumeTextToData(text));
    } catch (err) {
      if ((err as Error).message !== 'Cancelled') {
        setError(COPY.resumeImport.readError);
      }
    } finally {
      setOcrLoading(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={COPY.resumeImport.title}
      subtitle={COPY.resumeImport.subtitle}
      maxWidthClass="max-w-2xl"
    >
      {detected ? (
        <ReviewScreen
          detected={detected}
          onBack={() => setDetected(null)}
          onDone={handleClose}
        />
      ) : (
        <div className="space-y-4">
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !loading && !ocrLoading && inputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                inputRef.current?.click();
              }
            }}
            className={`ui-transition flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed p-8 text-center ${
              dragging
                ? 'border-accent bg-accent-tint/40'
                : 'border-hairline-strong bg-canvas-subtle/40 hover:border-accent/60 hover:bg-canvas-subtle'
            }`}
          >
            {loading || ocrLoading ? (
              <Loader2 size={24} className="animate-spin text-accent" />
            ) : (
              <FileUp size={24} strokeWidth={1.5} className="text-accent" />
            )}

            <p className="mt-3 text-[14px] font-medium text-ink-primary">
              {ocrLoading
                ? COPY.resumeImport.readingScan
                : loading
                  ? COPY.resumeImport.reading
                  : COPY.resumeImport.dropText}
            </p>
            <p className="mt-1 text-[12px] text-ink-muted">{COPY.resumeImport.fileHint}</p>

            {(loading || ocrLoading) && (
              <Button
                variant="secondary"
                size="sm"
                className="mt-3"
                onClick={(e) => {
                  e.stopPropagation();
                  resetState();
                }}
              >
                {COPY.resumeImport.cancel}
              </Button>
            )}

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (file) void processFile(file);
              }}
            />
          </div>

          {scanBuffer && !ocrLoading && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-amber-200 bg-amber-50/70 p-3.5 text-[12px] text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/30 dark:text-amber-200">
              <span className="inline-flex items-center gap-2 font-medium">
                <AlertTriangle size={15} className="shrink-0 text-amber-600" />
                {COPY.resumeImport.scanWarning}
              </span>
              <Button variant="secondary" size="sm" onClick={handleRunOcr}>
                <ScanText size={14} />
                {COPY.resumeImport.tryOcr}
              </Button>
            </div>
          )}

          {error && (
            <div className="rounded-control border border-red-200 bg-red-50/70 px-3 py-2 text-[12px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}
