import React, { useState } from 'react';
import { Menu, Moon, Search, Sun, User, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BrandWordmark } from './BrandWordmark';
import type { CategorySlug } from '../types/editorial';

export function Header() {
  const {
    route,
    navigate,
    categories,
    resolvedTheme,
    setThemeMode,
    user,
    liveEvents,
  } = useApp();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchText, setSearchText] = useState('');

  const hasActiveLive = liveEvents.some((e) => e.isActive);

  const primaryLinks: { label: string; active: boolean; onClick: () => void }[] = [
    {
      label: 'World',
      active: route.view === 'category' && route.slug === 'world',
      onClick: () => navigate({ view: 'category', slug: 'world' }),
    },
    {
      label: 'Kenya',
      active: route.view === 'category' && route.slug === 'kenya',
      onClick: () => navigate({ view: 'category', slug: 'kenya' }),
    },
    {
      label: 'Africa',
      active: route.view === 'category' && route.slug === 'africa',
      onClick: () => navigate({ view: 'category', slug: 'africa' }),
    },
    {
      label: 'Investigations',
      active: route.view === 'category' && route.slug === 'investigations',
      onClick: () => navigate({ view: 'category', slug: 'investigations' }),
    },
    {
      label: 'Multimedia',
      active: route.view === 'multimedia',
      onClick: () => navigate({ view: 'multimedia' }),
    },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDrawerOpen(false);
    navigate({ view: 'search', query: searchText.trim() });
  };

  const goCategory = (slug: CategorySlug) => {
    setDrawerOpen(false);
    navigate({ view: 'category', slug });
  };

  const isStaff =
    user && (user.role === 'admin' || user.role === 'editor' || user.role === 'journalist' || user.role === 'contributor');

  return (
    <header className="sticky top-0 z-40 border-b border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0]/95 dark:bg-[#11161F]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1280px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            navigate({ view: 'home' });
          }}
          aria-label="Meridian Home"
          className="cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2"
        >
          <BrandWordmark />
        </button>

        {/* Zone 2: Concise single-line editorial navigation */}
        <nav aria-label="Primary sections" className="hidden lg:flex items-center gap-6">
          {primaryLinks.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.onClick}
              className={`cursor-pointer whitespace-nowrap shrink-0 text-sm font-medium transition-colors pb-0.5 ${
                item.active
                  ? 'text-[#D65031] dark:text-[#E56848] border-b border-[#D65031] dark:border-[#E56848]'
                  : 'text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#171D27] dark:hover:text-[#F2EFE9]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        {/* Zone 3: Compact utility & primary action */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate({ view: 'live' })}
            className={`hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              route.view === 'live'
                ? 'text-[#D65031] dark:text-[#E56848]'
                : 'text-[#171D27] dark:text-[#F2EFE9] hover:text-[#D65031] dark:hover:text-[#E56848]'
            }`}
          >
            {hasActiveLive && (
              <span
                aria-hidden="true"
                className="inline-block h-1.5 w-1.5 rounded-full bg-[#D65031] dark:bg-[#E56848]"
              />
            )}
            <span>Live</span>
          </button>

          <button
            type="button"
            onClick={() => navigate({ view: 'search' })}
            aria-label="Search Meridian"
            className="inline-flex h-10 w-10 items-center justify-center text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#171D27] dark:hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => setThemeMode(resolvedTheme === 'dark' ? 'light' : 'dark')}
            aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-10 w-10 items-center justify-center text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#171D27] dark:hover:text-[#F2EFE9] transition-colors cursor-pointer"
          >
            {resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => navigate({ view: 'account' })}
            aria-label={user ? `Account for ${user.name}` : 'Sign in or subscribe'}
            className="hidden sm:inline-flex h-9 items-center gap-1.5 px-3 text-xs font-semibold border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] text-[#171D27] dark:text-[#F2EFE9] hover:border-[#171D27] dark:hover:border-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <User className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{user ? user.name.split(' ')[0] : 'Sign In'}</span>
          </button>

          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-expanded={drawerOpen}
            aria-label="Open all sections and edition directory"
            className="inline-flex h-9 items-center gap-2 px-3.5 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            {drawerOpen ? (
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Menu className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>Sections</span>
          </button>
        </div>
      </div>

      {/* Collapsible Full Sections & Edition Directory Drawer */}
      {drawerOpen && (
        <div className="border-t border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] shadow-lg">
          <div className="mx-auto max-w-[1280px] px-4 py-6 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                    Editorial Sections
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate({ view: 'home' });
                    }}
                    className="text-xs font-medium text-[#D65031] dark:text-[#E56848] hover:underline cursor-pointer"
                  >
                    Front Page
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 md:grid-cols-5">
                  {categories.map((cat) => (
                    <button
                      key={cat.slug}
                      type="button"
                      onClick={() => goCategory(cat.slug)}
                      className={`py-2 text-left text-sm font-medium border-b border-[#E9E6DF] dark:border-[#212936] transition-colors cursor-pointer ${
                        route.view === 'category' && route.slug === cat.slug
                          ? 'text-[#D65031] dark:text-[#E56848]'
                          : 'text-[#171D27] dark:text-[#F2EFE9] hover:text-[#D65031] dark:hover:text-[#E56848]'
                      }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-4 space-y-5 border-t pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8 border-[#DCD7CC] dark:border-[#2C3647]">
                <form onSubmit={handleSearchSubmit} className="space-y-2">
                  <label
                    htmlFor="header-drawer-search"
                    className="block text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]"
                  >
                    Search Archive
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="header-drawer-search"
                      type="search"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Headlines, topics, Kenya, authors..."
                      className="min-w-0 flex-1 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm text-[#171D27] dark:text-[#F2EFE9] placeholder:text-[#4A5260]/70"
                    />
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Search
                    </button>
                  </div>
                </form>

                <div className="flex flex-wrap gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate({ view: 'live' });
                    }}
                    className="px-3.5 py-2 text-xs font-semibold border border-[#DCD7CC] dark:border-[#2C3647] text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
                  >
                    Live Desk
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate({ view: 'multimedia' });
                    }}
                    className="px-3.5 py-2 text-xs font-semibold border border-[#DCD7CC] dark:border-[#2C3647] text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
                  >
                    Video & Podcasts
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDrawerOpen(false);
                      navigate({ view: 'account' });
                    }}
                    className="px-3.5 py-2 text-xs font-semibold bg-[#D65031] dark:bg-[#E56848] text-white cursor-pointer"
                  >
                    {user ? 'Reader Account & Preferences' : 'Subscribe / Sign In'}
                  </button>
                  {isStaff && (
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        navigate({ view: 'cms' });
                      }}
                      className="px-3.5 py-2 text-xs font-semibold bg-[#365B7D] text-white cursor-pointer"
                    >
                      Editorial CMS
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
