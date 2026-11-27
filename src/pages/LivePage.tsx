import React, { useEffect, useState } from 'react';
import { RefreshCw, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EditorialImage } from '../components/EditorialImage';
import { ArticleCard } from '../components/ArticleCard';
import { formatEditorialDate, formatEditorialTime } from '../utils/formatters';

export function LivePage({ slug }: { slug?: string }) {
  const { liveEvents, articles, refreshLiveEvents } = useApp();
  const [selectedSlug, setSelectedSlug] = useState<string>(
    slug || liveEvents[0]?.slug || ''
  );
  const [autoRefresh, setAutoRefresh] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (slug) setSelectedSlug(slug);
    else if (!selectedSlug && liveEvents[0]) setSelectedSlug(liveEvents[0].slug);
  }, [slug, liveEvents, selectedSlug]);

  useEffect(() => {
    if (!autoRefresh) return;
    const timer = window.setInterval(() => {
      refreshLiveEvents();
    }, 15000);
    return () => window.clearInterval(timer);
  }, [autoRefresh, refreshLiveEvents]);

  const activeEvent =
    liveEvents.find((e) => e.slug === selectedSlug) || liveEvents[0];

  const handleManualRefresh = async () => {
    setRefreshing(true);
    await refreshLiveEvents();
    setRefreshing(false);
  };

  if (!activeEvent) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6">
        <p className="text-sm text-[#4A5260] dark:text-[#A6B0BF]">No live dispatches available.</p>
      </div>
    );
  }

  const related = articles.filter((a) => activeEvent.relatedArticleIds.includes(a.id));

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
      {/* Live Desk Banner */}
      <div className="border-b border-[#DCD7CC] dark:border-[#2C3647] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-widest text-[#D65031] dark:text-[#E56848]">
            <Radio className="h-4 w-4" aria-hidden="true" />
            <span>
              {activeEvent.isActive ? 'Live Coverage Desk' : 'Archived Live Log'} ·{' '}
              {activeEvent.isDemonstration ? 'Demonstration Coverage' : 'Live Feed'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF] cursor-pointer">
              <input
                type="checkbox"
                checked={autoRefresh}
                onChange={(e) => setAutoRefresh(e.target.checked)}
                className="accent-[#D65031]"
              />
              <span>Auto-check every 15s</span>
            </label>
            <button
              type="button"
              onClick={handleManualRefresh}
              className="inline-flex items-center gap-1.5 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] px-3 py-1.5 text-xs font-semibold text-[#171D27] dark:text-[#F2EFE9] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh Desk</span>
            </button>
          </div>
        </div>

        {/* Event Switcher */}
        {liveEvents.length > 1 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {liveEvents.map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => setSelectedSlug(ev.slug)}
                className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  ev.id === activeEvent.id
                    ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                    : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF]'
                }`}
              >
                {ev.isActive ? 'Active: ' : 'Archive: '}
                {ev.location}
              </button>
            ))}
          </div>
        )}

        <h1 className="mt-4 font-serif-editorial text-3xl sm:text-4xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
          {activeEvent.title}
        </h1>
        <p className="mt-2 max-w-3xl text-base leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
          {activeEvent.overview}
        </p>
        <p className="mt-2 font-mono-tabular text-xs text-[#4A5260] dark:text-[#A6B0BF]">
          Location: {activeEvent.location} · Last updated {formatEditorialDate(activeEvent.lastUpdatedAt)} at{' '}
          {formatEditorialTime(activeEvent.lastUpdatedAt)} UTC
        </p>
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Chronological Updates Feed */}
        <div className="lg:col-span-8">
          <div className="mb-8">
            <EditorialImage src={activeEvent.heroImage} alt={activeEvent.title} aspect="16/9" />
          </div>

          <h2 className="mb-5 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
            Chronological Dispatches (Newest First)
          </h2>

          <div className="space-y-6">
            {activeEvent.updates.map((u) => (
              <article
                key={u.id}
                className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 sm:p-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9E6DF] dark:border-[#212936] pb-3">
                  <div className="flex items-center gap-2.5 text-xs">
                    <span className="font-mono-tabular font-semibold text-[#D65031] dark:text-[#E56848]">
                      {formatEditorialTime(u.timestamp)} UTC
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
                      {formatEditorialDate(u.timestamp)}
                    </span>
                    {u.isKeyDevelopment && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-semibold text-[#365B7D] dark:text-[#6B9BC3]">
                          Key Development
                        </span>
                      </>
                    )}
                  </div>
                  <span className="text-xs text-[#4A5260] dark:text-[#A6B0BF]">{u.location}</span>
                </div>

                <h3 className="mt-3 font-serif-editorial text-xl font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                  {u.headline}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                  {u.body}
                </p>
                <div className="mt-4 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                  Reporting by <strong className="text-[#171D27] dark:text-[#F2EFE9]">{u.reporterName}</strong> · {u.reporterRole}
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Key Developments & Related Coverage */}
        <aside className="lg:col-span-4 space-y-8">
          <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#D65031] dark:text-[#E56848]">
              Key Developments Summary
            </h2>
            <ul className="mt-3 space-y-3 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
              {activeEvent.keyDevelopments.map((kd, i) => (
                <li key={i} className="pt-3 first:pt-0 text-sm leading-relaxed text-[#171D27] dark:text-[#F2EFE9]">
                  {kd}
                </li>
              ))}
            </ul>
          </div>

          {related.length > 0 && (
            <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
              <h2 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
                Background Reporting
              </h2>
              <div className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                {related.map((art) => (
                  <ArticleCard key={art.id} article={art} variant="compact" showImage={false} />
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
