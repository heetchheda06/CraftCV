import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { forwardRef } from 'react';

const CONTROL_BASE =
  'ui-transition w-full rounded-xl border border-slate-200 bg-white/80 text-body text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none focus:ring-4 focus:ring-indigo-400/20 disabled:opacity-50 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-indigo-400';

export interface FieldWrapperProps {
  label?: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  className?: string;
  children: ReactNode;
}

export function FieldWrapper({
  label,
  htmlFor,
  hint,
  error,
  className = '',
  children,
}: FieldWrapperProps) {
  return (
    <div className={`group space-y-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className={`block text-[12px] font-medium transition-colors ${
            error
              ? 'text-rose-600 dark:text-rose-400'
              : 'text-slate-600 group-focus-within:text-indigo-600 dark:text-slate-300 dark:group-focus-within:text-indigo-400'
          }`}
        >
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="text-[12px] text-rose-600 dark:text-rose-400">{error}</p>
      ) : hint ? (
        <p className="text-[12px] text-slate-500 dark:text-slate-400">{hint}</p>
      ) : null}
    </div>
  );
}

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  wrapperClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, hint, error, id, className = '', wrapperClassName = '', ...rest }, ref) => {
    const control = (
      <input
        ref={ref}
        id={id}
        className={`${CONTROL_BASE} h-9 px-3 ${className}`}
        {...rest}
      />
    );

    if (!label && !hint && !error) return control;

    return (
      <FieldWrapper label={label} htmlFor={id} hint={hint} error={error} className={wrapperClassName}>
        {control}
      </FieldWrapper>
    );
  },
);
Input.displayName = 'Input';

export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  wrapperClassName?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, hint, error, id, className = '', wrapperClassName = '', rows = 3, ...rest }, ref) => {
    const control = (
      <textarea
        ref={ref}
        id={id}
        rows={rows}
        className={`${CONTROL_BASE} px-3 py-2 leading-relaxed ${className}`}
        {...rest}
      />
    );

    if (!label && !hint && !error) return control;

    return (
      <FieldWrapper label={label} htmlFor={id} hint={hint} error={error} className={wrapperClassName}>
        {control}
      </FieldWrapper>
    );
  },
);
Textarea.displayName = 'Textarea';

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: ReactNode;
  hint?: ReactNode;
  error?: string;
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, hint, error, id, className = '', wrapperClassName = '', children, ...rest }, ref) => {
    const control = (
      <select
        ref={ref}
        id={id}
        className={`${CONTROL_BASE} h-9 px-2.5 cursor-pointer ${className}`}
        {...rest}
      >
        {children}
      </select>
    );

    if (!label && !hint && !error) return control;

    return (
      <FieldWrapper label={label} htmlFor={id} hint={hint} error={error} className={wrapperClassName}>
        {control}
      </FieldWrapper>
    );
  },
);
Select.displayName = 'Select';
