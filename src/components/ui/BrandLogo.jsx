import React from 'react';

export function BrandLogo({ size = 'md', showTagline = false }) {
  const isLarge = size === 'lg';
  return (
    <div className={`flex flex-col ${isLarge ? 'items-center text-center' : 'items-start'}`}>
      <span
        className={`font-logo leading-none text-on-surface ${
          isLarge ? 'text-[44px]' : 'text-[30px]'
        }`}
      >
        Juliana Lima
      </span>
      <svg
        className={`${
          isLarge ? 'w-44 h-4 -mt-0.5' : 'w-32 h-3 -mt-0.5'
        } text-primary dark:text-on-framboesa-tint`}
        viewBox="0 0 180 22"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M12 10 C48 10, 74 10, 86 10 C83 6, 86 2, 90 6 C94 2, 97 6, 94 10 C92 13, 90 16, 90 16 C90 16, 88 13, 86 10"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M94 10 C106 10, 132 10, 168 10"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </svg>
      <span
        className={`uppercase font-semibold text-on-surface-variant logo-sub-lg ${
          isLarge ? 'text-[10px] mt-0.5' : 'text-[9px] mt-0.5'
        }`}
      >
        NAIL DESIGNER
      </span>
      {showTagline && (
        <span className="font-logo text-[22px] leading-snug text-primary dark:text-on-framboesa-tint mt-0.5">
          amor em cada detalhe ♡
        </span>
      )}
    </div>
  );
}
