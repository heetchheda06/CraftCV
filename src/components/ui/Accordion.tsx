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
  return (
    <div className={`border-b border-hairline last:border-b-0 ${className}`}>
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className="ui-transition flex w-full items-center justify-between gap-3 py-3 px-1 text-left cursor-pointer hover:bg-canvas-subtle/60 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 min-h-[40px]"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          {icon && (
            <span
              className={`shrink-0 ${
                isOpen ? 'text-accent' : 'text-ink-muted'
              }`}
            >
              {icon}
            </span>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-medium text-ink-primary truncate">
                {title}
              </span>
              {badge}
            </div>
            {subtitle && !isOpen && (
              <p className="text-[12px] text-ink-muted truncate mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <ChevronDown
          size={16}
          strokeWidth={1.5}
          className={`ui-transition shrink-0 text-ink-muted ${
            isOpen ? 'rotate-180 text-ink-primary' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="pt-2 pb-5 px-1 space-y-4">
          {children}
        </div>
      )}
    </div>
  );
}
