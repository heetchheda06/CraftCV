import { X } from 'lucide-react';
import { useEffect, type ReactNode } from 'react';

export interface ModalProps {
  open?: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  maxWidthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function Modal({
  open = true,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-lg',
  children,
  footer,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 dark:bg-black/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`w-full ${maxWidthClass} rounded-card border border-hairline bg-canvas-surface shadow-lg overflow-hidden`}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || subtitle) && (
          <div className="flex items-start justify-between gap-4 border-b border-hairline px-5 py-4">
            <div className="min-w-0">
              {title && (
                <h2 className="font-display text-section font-semibold text-ink-primary">
                  {title}
                </h2>
              )}
              {subtitle && (
                <p className="mt-0.5 text-[12px] text-ink-muted">{subtitle}</p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close dialog"
              className="ui-transition inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          </div>
        )}
        <div className="max-h-[75vh] overflow-y-auto custom-scrollbar p-5">
          {children}
        </div>
        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-hairline px-5 py-3 bg-canvas-page/60">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  widthClass?: string;
  children: ReactNode;
}

export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  widthClass = 'w-full max-w-[380px]',
  children,
}: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/30 backdrop-blur-xs transition-opacity dark:bg-black/55"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className={`h-full ${widthClass} border-l border-white/70 bg-white/85 backdrop-blur-xl shadow-2xl flex flex-col animate-[slideInRight_0.22s_cubic-bezier(0.22,1,0.36,1)] dark:border-white/10 dark:bg-slate-950/90`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-3 border-b border-indigo-100/70 px-5 py-3.5 shrink-0 dark:border-white/10">
          <div className="min-w-0">
            <h2 className="font-display text-section font-semibold text-ink-primary truncate">
              {title}
            </h2>
            {subtitle && (
              <p className="text-[12px] text-ink-muted truncate">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close panel"
            className="ui-transition inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-ink-muted hover:bg-canvas-subtle hover:text-ink-primary cursor-pointer"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-5">
          {children}
        </div>
      </div>
    </div>
  );
}
