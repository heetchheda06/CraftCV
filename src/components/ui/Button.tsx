import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { forwardRef } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'tertiary' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-accent text-white hover:bg-accent-hover border border-transparent',
  secondary:
    'bg-canvas-surface text-ink-primary border border-hairline hover:bg-canvas-subtle hover:border-hairline-strong',
  ghost:
    'bg-transparent text-ink-secondary border border-transparent hover:bg-canvas-subtle hover:text-ink-primary',
  tertiary:
    'bg-transparent text-ink-secondary border border-transparent hover:text-ink-primary underline-offset-4 hover:underline px-1',
  danger:
    'bg-transparent text-red-600 dark:text-red-400 border border-transparent hover:bg-red-50 dark:hover:bg-red-950/30',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-[13px] gap-1.5', // 32px
  md: 'h-9 px-3.5 text-[13px] sm:text-body gap-1.5', // 36px
  icon: 'h-9 w-9 p-0 justify-center', // 36px icon button (min 40px tap target area via touch helper on mobile)
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'secondary', size = 'md', className = '', type = 'button', children, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        type={type}
        className={`ui-transition inline-flex items-center justify-center rounded-control font-medium whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/30 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
        {...rest}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
