import React from 'react';

export function BrandWordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <svg
        width="22"
        height="22"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <circle cx="12" cy="12" r="9.5" stroke="currentColor" strokeWidth="1.5" />
        <ellipse cx="12" cy="12" rx="4.2" ry="9.5" stroke="currentColor" strokeWidth="1.2" />
        <line x1="2.5" y1="12" x2="21.5" y2="12" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="12" cy="12" r="2.2" fill="#D65031" />
      </svg>
      <span className="font-serif-editorial text-xl font-bold tracking-tight text-[#171D27] dark:text-[#F2EFE9]">
        MERIDIAN
      </span>
    </span>
  );
}
