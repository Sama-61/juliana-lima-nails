import React from 'react';

export function SegmentedControl({ options, value, onChange, ariaLabel }) {
  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className="inline-grid w-full sm:w-auto p-1 rounded-full liquid-glass"
      style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(option.value)}
            className={`min-h-[36px] px-4 py-1.5 rounded-full text-[13px] font-semibold transition-all duration-150 whitespace-nowrap ${
              active
                ? 'liquid-glass-pill text-on-surface'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
