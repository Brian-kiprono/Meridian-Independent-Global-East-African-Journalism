import React from 'react';
import { ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatEditorialTime } from '../utils/formatters';

export function BreakingStrip() {
  const { breaking, navigate } = useApp();
  if (!breaking || !breaking.active) return null;

  return (
    <div className="border-b border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27]">
      <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <div className="flex min-w-0 flex-1 items-baseline gap-3">
          <span className="shrink-0 text-xs font-semibold tracking-wider uppercase text-[#D65031] dark:text-[#E56848]">
            {breaking.label}
          </span>
          <span aria-hidden="true" className="text-[#DCD7CC] dark:text-[#2C3647]">
            /
          </span>
          <button
            type="button"
            onClick={() => navigate({ view: 'article', slug: breaking.articleSlug })}
            className="min-w-0 truncate text-left text-sm font-medium text-[#171D27] dark:text-[#F2EFE9] hover:text-[#D65031] dark:hover:text-[#E56848] transition-colors cursor-pointer"
          >
            {breaking.headline}
          </button>
        </div>

        <div className="flex shrink-0 items-center gap-4 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
          <span className="font-mono-tabular whitespace-nowrap">
            Updated {formatEditorialTime(breaking.updatedAt)} UTC
          </span>
          <button
            type="button"
            onClick={() => navigate({ view: 'live' })}
            className="inline-flex items-center gap-1 font-medium text-[#365B7D] dark:text-[#6B9BC3] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Live Desk</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
