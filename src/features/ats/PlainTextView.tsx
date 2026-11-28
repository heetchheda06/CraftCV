import { useState } from 'react';
import { Check, Copy, FileText } from 'lucide-react';

interface PlainTextViewProps {
  plainText: string;
}

export function PlainTextView({ plainText }: PlainTextViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(plainText).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileText className="h-4 w-4 text-accent" />
          <div>
            <h3 className="text-xs font-medium text-ink-primary">
              ATS Plain-Text Reading Order
            </h3>
            <p className="text-[11px] text-ink-muted">
              Preview how automated screening parsers extract your text line-by-line.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          className="ui-transition inline-flex items-center gap-1.5 rounded-control border border-hairline bg-canvas-surface px-2.5 py-1.5 text-xs font-medium text-ink-secondary hover:bg-canvas-subtle cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-teal-600" /> : <Copy className="h-3.5 w-3.5" />}
          {copied ? 'Copied' : 'Copy Text'}
        </button>
      </div>

      <pre className="custom-scrollbar max-h-[420px] overflow-auto whitespace-pre-wrap rounded-card border border-hairline bg-[#0D1117] p-4 font-mono text-[11px] leading-relaxed text-slate-100">
        {plainText || 'Add your personal info, experience, and skills to inspect the parsed text.'}
      </pre>
    </div>
  );
}
