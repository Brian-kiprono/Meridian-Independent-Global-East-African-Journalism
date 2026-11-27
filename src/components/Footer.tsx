import React from 'react';
import { useApp } from '../context/AppContext';
import { BrandWordmark } from './BrandWordmark';

export function Footer() {
  const { categories, navigate, themeMode, setThemeMode, user } = useApp();
  const isStaff =
    user && (user.role === 'admin' || user.role === 'editor' || user.role === 'journalist' || user.role === 'contributor');

  return (
    <footer className="mt-20 border-t border-[#DCD7CC] dark:border-[#2C3647] bg-[#E9E6DF]/60 dark:bg-[#171D27] text-[#171D27] dark:text-[#F2EFE9]">
      <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="md:col-span-4 space-y-4">
            <button
              type="button"
              onClick={() => navigate({ view: 'home' })}
              className="cursor-pointer text-left"
            >
              <BrandWordmark />
            </button>
            <p className="text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF] max-w-sm">
              Independent international journalism anchored in East Africa. Reporting from Nairobi,
              Mombasa, Kigali, Lagos, London, and Geneva.
            </p>
            <div className="flex items-center gap-2 pt-1">
              <span className="text-xs text-[#4A5260] dark:text-[#A6B0BF]">Theme:</span>
              {(['light', 'dark', 'system'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setThemeMode(mode)}
                  className={`px-2.5 py-1 text-xs font-medium capitalize border transition-colors cursor-pointer ${
                    themeMode === mode
                      ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                      : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#171D27] dark:hover:text-[#F2EFE9]'
                  }`}
                >
                  {mode}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-5">
            <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
              Sections
            </h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => navigate({ view: 'category', slug: cat.slug })}
                  className="text-left text-sm text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#D65031] dark:hover:text-[#E56848] transition-colors cursor-pointer"
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
              Desk & Standards
            </h3>
            <ul className="space-y-2 text-sm text-[#4A5260] dark:text-[#A6B0BF]">
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'live' })}
                  className="hover:text-[#171D27] dark:hover:text-[#F2EFE9] cursor-pointer"
                >
                  Live Dispatches
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'multimedia' })}
                  className="hover:text-[#171D27] dark:hover:text-[#F2EFE9] cursor-pointer"
                >
                  Video, Audio & Podcasts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'standards' })}
                  className="hover:text-[#171D27] dark:hover:text-[#F2EFE9] cursor-pointer"
                >
                  Editorial Standards & Sources
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'account' })}
                  className="hover:text-[#171D27] dark:hover:text-[#F2EFE9] cursor-pointer"
                >
                  Reader Account & Newsletters
                </button>
              </li>
              {isStaff && (
                <li>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'cms' })}
                    className="font-semibold text-[#365B7D] dark:text-[#6B9BC3] hover:underline cursor-pointer"
                  >
                    Editorial CMS Workspace
                  </button>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#DCD7CC] dark:border-[#2C3647] pt-6 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
          <p>
            © {new Date().getFullYear()} Meridian Media Group. Demonstration editions and illustrative datasets are explicitly labeled across all coverage.
          </p>
          <p className="font-mono-tabular">Nairobi · Kampala · Kigali · Lagos · London · Geneva</p>
        </div>
      </div>
    </footer>
  );
}
