import type { ReactNode } from 'react';

export interface TabItem<T extends string> {
  id: T;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
}

export interface TabsProps<T extends string> {
  items: TabItem<T>[];
  activeId: T;
  onChange: (id: T) => void;
  variant?: 'segmented' | 'underline';
  className?: string;
}

export function Tabs<T extends string>({
  items,
  activeId,
  onChange,
  variant = 'segmented',
  className = '',
}: TabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={`flex items-center gap-4 border-b border-hairline overflow-x-auto ${className}`}
      >
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(item.id)}
              className={`ui-transition relative inline-flex items-center gap-1.5 py-2.5 text-[13px] font-medium whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
                active
                  ? 'text-ink-primary after:absolute after:inset-x-0 after:bottom-0 after:h-[2px] after:bg-accent'
                  : 'text-ink-muted hover:text-ink-primary'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`inline-flex items-center gap-1 rounded-control bg-canvas-subtle p-1 border border-hairline ${className}`}
    >
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.id)}
            className={`ui-transition inline-flex flex-1 items-center justify-center gap-1.5 rounded-[6px] px-2.5 py-1.5 text-[12px] sm:text-[13px] font-medium whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${
              active
                ? 'bg-canvas-surface text-ink-primary shadow-2xs'
                : 'text-ink-muted hover:text-ink-primary'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge}
          </button>
        );
      })}
    </div>
  );
}
