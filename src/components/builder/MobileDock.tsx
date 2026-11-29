import { Download, Eye, FileEdit, ShieldCheck } from 'lucide-react';
import { COPY } from '../../content/copy';

interface MobileDockProps {
  mobileTab: 'edit' | 'preview' | 'ats';
  atsScore: number;
  onSelectTab: (tab: 'edit' | 'preview' | 'ats') => void;
  onDownload: () => void;
}

export function MobileDock({
  mobileTab,
  atsScore,
  onSelectTab,
  onDownload,
}: MobileDockProps) {
  return (
    <div className="no-print fixed inset-x-4 bottom-3 z-30 md:hidden">
      <div className="mx-auto grid max-w-md grid-cols-4 gap-1 rounded-2xl border border-white/80 bg-white/85 p-1.5 shadow-[0_16px_40px_-12px_rgba(79,70,229,0.3)] backdrop-blur-xl dark:border-white/15 dark:bg-slate-900/90">
        <button
          type="button"
          onClick={() => onSelectTab('edit')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 ${
            mobileTab === 'edit'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <FileEdit size={15} strokeWidth={1.75} />
          <span>{COPY.builder.tabs.edit}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('preview')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 ${
            mobileTab === 'preview'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <Eye size={15} strokeWidth={1.75} />
          <span>{COPY.builder.tabs.preview}</span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('ats')}
          className={`flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 ${
            mobileTab === 'ats'
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
              : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          <ShieldCheck size={15} strokeWidth={1.75} />
          <span>Check {atsScore}</span>
        </button>

        <button
          type="button"
          onClick={onDownload}
          className="flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-white/5 cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60"
        >
          <Download size={15} strokeWidth={1.85} />
          <span>{COPY.common.download}</span>
        </button>
      </div>
    </div>
  );
}
