import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

export interface AccordionItemProps {
  title: ReactNode;
  subtitle?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
  className?: string;
}

export function AccordionItem({
  title,
  subtitle,
  icon,
  badge,
  isOpen,
  onToggle,
  children,
  className = '',
}: AccordionItemProps) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      className={`rounded-3xl border transition-colors ${
        isOpen
          ? 'border-indigo-200/80 bg-white/80 shadow-[0_14px_38px_-16px_rgba(79,70,229,0.2)] dark:border-indigo-400/30 dark:bg-white/5'
          : 'border-white/70 bg-white/60 hover:border-indigo-200/60 dark:border-white/10 dark:bg-white/[0.03]'
      } ${className}`}
    >
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-3 rounded-3xl px-4 py-3.5 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-400/60 min-h-[44px]"
      >
        <div className="flex items-center gap-3 min-w-0">
          {icon && <span className="shrink-0">{icon}</span>}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-[14.5px] font-semibold text-slate-900 dark:text-white truncate">
                {title}
              </span>
              {badge}
            </div>
            {subtitle && !isOpen && (
              <p className="text-[12px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <ChevronDown
          size={17}
          strokeWidth={1.75}
          className={`shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? 'rotate-180 text-indigo-600 dark:text-indigo-400' : ''
          }`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="border-t border-indigo-100/70 px-4 pt-3.5 pb-5 space-y-4 dark:border-white/10">
              {children}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
