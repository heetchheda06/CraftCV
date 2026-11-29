import { useState } from 'react';
import { FileUp, Link2 } from 'lucide-react';
import { HOME_COPY } from './homeData';

interface StartFromResumeProps {
  onOpenResumeImport: () => void;
  onOpenLinkedInImport: () => void;
}

export function StartFromResume({
  onOpenResumeImport,
  onOpenLinkedInImport,
}: StartFromResumeProps) {
  const [dragging, setDragging] = useState(false);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragging(false);
        onOpenResumeImport();
      }}
      className={`mt-5 rounded-3xl border p-4 backdrop-blur-xl transition-all duration-200 ${
        dragging
          ? 'border-dashed border-indigo-500 bg-indigo-50/80 shadow-[0_12px_32px_-12px_rgba(99,102,241,0.35)] dark:border-indigo-400 dark:bg-indigo-950/50'
          : 'border-white/70 bg-white/60 shadow-[0_12px_36px_-14px_rgba(79,70,229,0.16)] hover:border-dashed hover:border-indigo-300 dark:border-white/15 dark:bg-white/5 dark:hover:border-indigo-400/60'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
            {HOME_COPY.importCard.title}
          </p>
          <p className="text-[12px] text-slate-500 dark:text-slate-400">
            {HOME_COPY.importCard.desc}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenResumeImport}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 px-3 text-[12px] font-semibold text-slate-800 shadow-xs transition-all hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 cursor-pointer"
          >
            <FileUp size={13} strokeWidth={1.75} className="text-indigo-600 dark:text-indigo-400" />
            {HOME_COPY.importCard.uploadButton}
          </button>

          <button
            type="button"
            onClick={onOpenLinkedInImport}
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-white/80 bg-white/80 px-3 text-[12px] font-semibold text-slate-800 shadow-xs transition-all hover:bg-white hover:shadow-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 dark:border-white/15 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 cursor-pointer"
          >
            <Link2 size={13} strokeWidth={1.75} className="text-violet-600 dark:text-violet-400" />
            {HOME_COPY.importCard.linkedinButton}
          </button>
        </div>
      </div>
    </div>
  );
}
