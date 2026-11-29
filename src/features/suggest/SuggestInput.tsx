import { useId, useRef, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import type { DomainId } from '../../types/resume';
import {
  recordSuggestionUsage,
  useSuggestions,
  type SuggestCategory,
} from './useSuggestions';

interface SuggestInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: ReactNode;
  value: string;
  onChangeValue: (next: string) => void;
  category: SuggestCategory;
  domain: DomainId;
  wrapperClassName?: string;
  onSelectSuggestion?: (item: string) => void;
}

export function SuggestInput({
  label,
  value,
  onChangeValue,
  category,
  domain,
  wrapperClassName = '',
  className = '',
  onSelectSuggestion,
  id,
  onKeyDown,
  ...props
}: SuggestInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const listboxId = `${inputId}-listbox`;
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const suggestions = useSuggestions(category, value, domain, 6);
  const showDropdown = open && suggestions.length > 0;

  const pickItem = (item: string) => {
    recordSuggestionUsage(category, item);
    onChangeValue(item);
    onSelectSuggestion?.(item);
    setOpen(false);
    setActiveIndex(-1);
  };

  return (
    <div ref={containerRef} className={`relative space-y-1 ${wrapperClassName}`}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-[12px] font-medium text-ink-secondary"
        >
          {label}
        </label>
      )}
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-autocomplete="list"
        aria-expanded={showDropdown}
        aria-controls={showDropdown ? listboxId : undefined}
        aria-activedescendant={
          showDropdown && activeIndex >= 0 ? `${listboxId}-opt-${activeIndex}` : undefined
        }
        value={value}
        onFocus={() => setOpen(true)}
        onBlur={() => {
          setTimeout(() => setOpen(false), 140);
        }}
        onChange={(e) => {
          onChangeValue(e.target.value);
          setOpen(true);
          setActiveIndex(-1);
        }}
        onKeyDown={(e) => {
          if (showDropdown) {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setActiveIndex((prev) => (prev + 1) % suggestions.length);
              return;
            }
            if (e.key === 'ArrowUp') {
              e.preventDefault();
              setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
              return;
            }
            if (e.key === 'Enter' && activeIndex >= 0 && suggestions[activeIndex]) {
              e.preventDefault();
              pickItem(suggestions[activeIndex]);
              return;
            }
            if (e.key === 'Escape') {
              setOpen(false);
              setActiveIndex(-1);
              return;
            }
          }
          onKeyDown?.(e);
        }}
        className={`ui-transition h-9 w-full rounded-control border border-hairline bg-canvas-surface px-3 text-body text-ink-primary placeholder:text-ink-subtle focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25 disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
        {...props}
      />

      {showDropdown && (
        <ul
          id={listboxId}
          role="listbox"
          className="custom-scrollbar absolute left-0 right-0 top-full z-30 mt-1 max-h-48 overflow-auto rounded-card border border-hairline bg-canvas-surface p-1 shadow-lg"
        >
          {suggestions.map((item, idx) => {
            const isHighlighted = idx === activeIndex;
            return (
              <li
                key={item}
                id={`${listboxId}-opt-${idx}`}
                role="option"
                aria-selected={isHighlighted}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pickItem(item);
                }}
                className={`ui-transition cursor-pointer rounded-control px-2.5 py-1.5 text-[13px] ${
                  isHighlighted
                    ? 'bg-accent-tint text-accent font-medium'
                    : 'text-ink-primary hover:bg-canvas-subtle'
                }`}
              >
                {item}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
