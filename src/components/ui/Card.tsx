import type { HTMLAttributes, ReactNode } from 'react';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padded?: 'none' | 'sm' | 'md';
  children: ReactNode;
}

const PADDING_MAP = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
};

export function Card({
  interactive = false,
  padded = 'sm',
  className = '',
  children,
  ...rest
}: CardProps) {
  return (
    <div
      className={`rounded-card border border-hairline bg-canvas-surface ${PADDING_MAP[padded]} ${
        interactive ? 'ui-transition hover:border-hairline-strong hover:shadow-sm' : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
