import { useRef, useState } from 'react';
import { FileArchive, FileText, Loader2, ShieldCheck } from 'lucide-react';
import { COPY } from '../../content/copy';
import type { ResumeData } from '../../types/resume';
import { Button, Modal, Tabs, Textarea } from '../../components/ui';
import { readResumeFile } from './fileReader';
import { readLinkedInZip } from './linkedinZipReader';
import { resumeTextToData } from './resumeTextToData';
import { ReviewScreen } from './ReviewScreen';

interface LinkedInImportModalProps {
  open: boolean;
  onClose: () => void;
}

export function LinkedInImportModal({ open, onClose }: LinkedInImportModalProps) {
  const zipInputRef = useRef<HTMLInputElement>(null);
  const pdfInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<'zip' | 'pdf' | 'paste'>('zip');
  const [pastedText, setPastedText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [detected, setDetected] = useState<Partial<ResumeData> | null>(null);

  const handleClose = () => {
    setError(null);
    setLoading(false);
    setDetected(null);
    onClose();
  };

  const handleZipFile = async (file: File) => {
    setError(null);
    setLoading(true);
    try {
      const data = await readLinkedInZip(file);
      const hasAny =
        Boolean(data.personalInfo?.fullName) ||
        Boolean(data.experience?.length) ||
        Boolean(data.education?.length) ||
        Boolean(data.skills?.length);
      if (!hasAny) {
        setError(COPY.linkedinImport.zipError);
        return;
      }
      setDetected(data);
    } catch {
      setError(COPY.linkedinImport.zipError);
    } finally {
      setLoading(false);
    }
  };

  const handlePdfFile = async (file: File) => {
    setError(null);
    setLoading(true);
    const res = await readResumeFile(file);
    setLoading(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (res.isLikelyScan) {
      setError(COPY.resumeImport.scanWarning);
      return;
    }
    setDetected(resumeTextToData(res.text));
  };

  const handleParsePaste = () => {
    setError(null);
    if (!pastedText.trim()) {
      setError(COPY.linkedinImport.pasteEmpty);
      return;
    }
    setDetected(resumeTextToData(pastedText));
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={COPY.linkedinImport.title}
      subtitle={COPY.linkedinImport.subtitle}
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
          {/* 3-step honest guide */}
          <div className="rounded-card border border-hairline bg-canvas-subtle/60 p-3.5">
            <p className="text-[12px] font-semibold text-ink-primary">
              {COPY.linkedinImport.guideTitle}
            </p>
            <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-[12px] text-ink-secondary">
              {COPY.linkedinImport.guideSteps.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>

          <Tabs
            activeId={tab}
            onChange={(id) => {
              setTab(id);
              setError(null);
            }}
            items={[
              { id: 'zip', label: COPY.linkedinImport.tabs.zip },
              { id: 'pdf', label: COPY.linkedinImport.tabs.pdf },
              { id: 'paste', label: COPY.linkedinImport.tabs.paste },
            ]}
            className="w-full"
          />

          {tab === 'zip' && (
            <div
              onClick={() => !loading && zipInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  zipInputRef.current?.click();
                }
              }}
              className="ui-transition flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed border-hairline-strong bg-canvas-subtle/40 p-7 text-center hover:border-accent/60 hover:bg-canvas-subtle"
            >
              {loading ? (
                <Loader2 size={22} className="animate-spin text-accent" />
              ) : (
                <FileArchive size={22} strokeWidth={1.5} className="text-accent" />
              )}
              <p className="mt-2.5 text-[13px] font-medium text-ink-primary">
                {loading ? COPY.linkedinImport.zipReading : COPY.linkedinImport.zipDrop}
              </p>
              <input
                ref={zipInputRef}
                type="file"
                accept=".zip,application/zip"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) void handleZipFile(f);
                }}
              />
            </div>
          )}

          {tab === 'pdf' && (
            <div
              onClick={() => !loading && pdfInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  pdfInputRef.current?.click();
                }
              }}
              className="ui-transition flex cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed border-hairline-strong bg-canvas-subtle/40 p-7 text-center hover:border-accent/60 hover:bg-canvas-subtle"
            >
              {loading ? (
                <Loader2 size={22} className="animate-spin text-accent" />
              ) : (
                <FileText size={22} strokeWidth={1.5} className="text-accent" />
              )}
              <p className="mt-2.5 text-[13px] font-medium text-ink-primary">
                {loading ? COPY.resumeImport.reading : COPY.linkedinImport.pdfHint}
              </p>
              <input
                ref={pdfInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  e.target.value = '';
                  if (f) void handlePdfFile(f);
                }}
              />
            </div>
          )}

          {tab === 'paste' && (
            <div className="space-y-3">
              <Textarea
                label={COPY.linkedinImport.pasteLabel}
                rows={6}
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                placeholder={COPY.linkedinImport.pastePlaceholder}
              />
              <Button variant="primary" size="md" className="w-full" onClick={handleParsePaste}>
                {COPY.linkedinImport.pasteButton}
              </Button>
            </div>
          )}

          {error && (
            <div className="rounded-control border border-red-200 bg-red-50/70 px-3 py-2 text-[12px] text-red-700 dark:border-red-900 dark:bg-red-950/30 dark:text-red-300">
              {error}
            </div>
          )}

          <p className="flex items-center justify-center gap-1.5 text-[12px] text-ink-muted">
            <ShieldCheck size={14} strokeWidth={1.5} className="text-teal-500" />
            {COPY.linkedinImport.privacyNote}
          </p>
        </div>
      )}
    </Modal>
  );
}
