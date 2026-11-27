import React, { useState } from 'react';

interface EditorialImageProps {
  src?: string;
  alt: string;
  aspect?: '16/9' | '4/3' | '3/2' | '21/9' | 'auto';
  className?: string;
  fallbackTheme?: string;
  plateTitle?: string;
  caption?: string;
  credit?: string;
  priority?: boolean;
}

const THEME_PALETTES: Record<string, { bg: string; accent: string; label: string }> = {
  maritime: {
    bg: 'from-[#1D2B3A] via-[#2A3F54] to-[#171D27]',
    accent: '#6B9BC3',
    label: 'Maritime & Logistics Plate',
  },
  climate: {
    bg: 'from-[#22332A] via-[#344C3D] to-[#171D27]',
    accent: '#829385',
    label: 'Climate & Energy Plate',
  },
  health: {
    bg: 'from-[#23322F] via-[#354E48] to-[#171D27]',
    accent: '#829385',
    label: 'Public Health Plate',
  },
  finance: {
    bg: 'from-[#1D2430] via-[#2B374B] to-[#171D27]',
    accent: '#E56848',
    label: 'Markets & Policy Plate',
  },
  sport: {
    bg: 'from-[#33221D] via-[#4D3028] to-[#171D27]',
    accent: '#E56848',
    label: 'Athletics & Sport Plate',
  },
  science: {
    bg: 'from-[#1B2638] via-[#2C415E] to-[#171D27]',
    accent: '#6B9BC3',
    label: 'Science & Research Plate',
  },
  kenya: {
    bg: 'from-[#2A2520] via-[#42362C] to-[#171D27]',
    accent: '#E56848',
    label: 'East Africa Dispatch Plate',
  },
};

export function EditorialImage({
  src,
  alt,
  aspect = '16/9',
  className = '',
  fallbackTheme = 'finance',
  plateTitle,
  caption,
  credit,
  priority = false,
}: EditorialImageProps) {
  const [failed, setFailed] = useState(false);

  const aspectClass =
    aspect === '16/9'
      ? 'aspect-video'
      : aspect === '4/3'
        ? 'aspect-[4/3]'
        : aspect === '3/2'
          ? 'aspect-[3/2]'
          : aspect === '21/9'
            ? 'aspect-[21/9]'
            : '';

  const palette = THEME_PALETTES[fallbackTheme] || THEME_PALETTES.finance;
  const showFallback = !src || failed;

  return (
    <figure className={`m-0 ${className}`}>
      <div
        className={`relative w-full overflow-hidden bg-[#E9E6DF] dark:bg-[#212936] border border-[#DCD7CC] dark:border-[#2C3647] ${aspectClass}`}
      >
        {!showFallback ? (
          <img
            src={src}
            alt={alt}
            referrerPolicy="no-referrer"
            loading={priority ? 'eager' : 'lazy'}
            onError={() => setFailed(true)}
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
          />
        ) : (
          <div
            role="img"
            aria-label={alt}
            className={`relative flex h-full w-full flex-col justify-between bg-gradient-to-br ${palette.bg} p-5 text-[#F2EFE9]`}
          >
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
              viewBox="0 0 400 240"
              preserveAspectRatio="none"
            >
              <line x1="0" y1="60" x2="400" y2="60" stroke={palette.accent} strokeWidth="0.7" />
              <line x1="0" y1="120" x2="400" y2="120" stroke={palette.accent} strokeWidth="0.7" />
              <line x1="0" y1="180" x2="400" y2="180" stroke={palette.accent} strokeWidth="0.7" />
              <line x1="100" y1="0" x2="100" y2="240" stroke={palette.accent} strokeWidth="0.7" />
              <line x1="200" y1="0" x2="200" y2="240" stroke={palette.accent} strokeWidth="0.7" />
              <line x1="300" y1="0" x2="300" y2="240" stroke={palette.accent} strokeWidth="0.7" />
              <circle cx="310" cy="80" r="56" stroke={palette.accent} strokeWidth="1" fill="none" />
              <circle cx="310" cy="80" r="24" stroke="#F2EFE9" strokeWidth="0.8" fill="none" />
            </svg>
            <div className="relative flex items-center justify-between text-[11px] font-mono-tabular tracking-wider uppercase text-[#F2EFE9]/75">
              <span>Meridian Archive</span>
              <span>{palette.label}</span>
            </div>
            <div className="relative max-w-md pt-6">
              <p className="font-serif-editorial text-lg sm:text-xl font-medium leading-snug text-[#F2EFE9]">
                {plateTitle || alt}
              </p>
            </div>
          </div>
        )}
      </div>
      {(caption || credit) && (
        <figcaption className="mt-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1 text-xs leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
          {caption && <span className="font-serif-editorial italic">{caption}</span>}
          {credit && <span className="font-mono-tabular text-[11px] opacity-80">{credit}</span>}
        </figcaption>
      )}
    </figure>
  );
}
