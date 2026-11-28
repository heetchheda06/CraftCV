import type { ReactNode } from 'react';

export interface EmptyStateProps {
  icon?: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = '',
}: EmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-card border border-dashed border-hairline px-5 py-8 text-center ${className}`}
    >
      {icon && (
        <div className="mb-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-canvas-subtle text-ink-muted">
          {icon}
        </div>
      )}
      <p className="text-[14px] font-medium text-ink-primary">{title}</p>
      {description && (
        <p className="mt-1 max-w-[34ch] text-[12px] text-ink-muted leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = 'h-4 w-full' }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-control bg-canvas-subtle ${className}`}
    />
  );
}
