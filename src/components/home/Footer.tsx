import { FileText } from 'lucide-react';
import { HOME_COPY } from './homeData';

interface FooterProps {
  onOpenBuilder: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export function Footer({ onOpenBuilder, onNavigateSection }: FooterProps) {
  return (
    <footer className="relative bg-white/50 py-8 backdrop-blur-md dark:bg-slate-950/70">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-400/50 to-transparent"
      />
      <div className="mx-auto flex max-w-app flex-col items-center justify-between gap-3 px-5 sm:flex-row sm:px-8">
        <div className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-300">
          <FileText size={15} strokeWidth={1.75} className="text-indigo-600 dark:text-indigo-400" />
          <span className="font-display font-semibold text-slate-900 dark:text-white">
            {HOME_COPY.brand}
          </span>
          <span className="text-slate-500 dark:text-slate-400">
            — {HOME_COPY.footer.tagline}
          </span>
        </div>

        <div className="flex items-center gap-5 text-[12.5px] font-medium text-slate-600 dark:text-slate-400">
          <a
            href="#templates"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('templates');
            }}
            className="hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 rounded dark:hover:text-white"
          >
            {HOME_COPY.footer.designs}
          </a>
          <a
            href="#professions"
            onClick={(e) => {
              e.preventDefault();
              onNavigateSection('professions');
            }}
            className="hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 rounded dark:hover:text-white"
          >
            {HOME_COPY.footer.fields}
          </a>
          <button
            type="button"
            onClick={onOpenBuilder}
            className="hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 rounded dark:hover:text-white cursor-pointer"
          >
            {HOME_COPY.footer.openBuilder}
          </button>
        </div>
      </div>
    </footer>
  );
}
