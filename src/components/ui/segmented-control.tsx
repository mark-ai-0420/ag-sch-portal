import React from 'react';

export interface SegmentedControlOption<T extends string = string> {
  value: T;
  label: React.ReactNode;
  badge?: number | string;
  ariaLabel?: string;
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentedControlOption<T>[];
  value: T;
  onChange: (value: T) => void;
  size?: 'sm' | 'md';
  className?: string;
  role?: 'group' | 'tablist';
  ariaLabel?: string;
}

/**
 * Standardized institutional segmented toggle control adhering to DESIGN.md.
 * Provides accessible keyboard and visual navigation across tabs and filters.
 */
export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  size = 'md',
  className = '',
  role = 'group',
  ariaLabel,
}: SegmentedControlProps<T>) {
  const sizeClasses = size === 'sm' ? 'text-xs py-1 px-2.5' : 'text-xs sm:text-sm py-1.5 px-3';

  return (
    <div
      className={`inline-flex rounded-md border border-[#D6D3CB] bg-white divide-x divide-[#D6D3CB] overflow-hidden select-none ${className}`}
      role={role}
      aria-label={ariaLabel}
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role={role === 'tablist' ? 'tab' : 'button'}
            aria-selected={role === 'tablist' ? isSelected : undefined}
            aria-pressed={role === 'group' ? isSelected : undefined}
            aria-label={option.ariaLabel}
            onClick={() => onChange(option.value)}
            className={`flex items-center justify-center gap-1.5 font-medium transition cursor-pointer min-h-[36px] ${sizeClasses} ${
              isSelected
                ? 'bg-[#0B2240] text-white font-semibold'
                : 'text-slate-700 hover:bg-[#F8F7F4] hover:text-slate-900'
            }`}
          >
            <span>{option.label}</span>
            {option.badge !== undefined && (
              <span
                className={`ml-1 px-1.5 py-0.2 rounded text-[10px] font-semibold tabular-nums ${
                  isSelected
                    ? 'bg-white/20 text-white'
                    : 'bg-[#F2F1ED] text-slate-800'
                }`}
              >
                {option.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
