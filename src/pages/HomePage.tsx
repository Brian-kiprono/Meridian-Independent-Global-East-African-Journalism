import React, { useState } from 'react';
import { ArrowRight, ExternalLink, Headphones, Play, Radio } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ArticleCard } from '../components/ArticleCard';
import { EditorialImage } from '../components/EditorialImage';
import { AfricaCorridorMap } from '../components/DataVisualizations';
import { formatEditorialDate, formatEditorialTime, formatRelativeOrDate } from '../utils/formatters';
import type { AfricaSubregion, CategorySlug } from '../types/editorial';

export function HomePage() {
  const {
    articles,
    authors,
    categories,
    liveEvents,
    multimedia,
    wireItems,
    wireStatus,
    user,
    navigate,
    playAudioItem,
  } = useApp();

  const [africaFilter, setAfricaFilter] = useState<AfricaSubregion>('Kenya');

  const leadArticle = articles.find((a) => a.featuredRank === 'lead') || articles[0];
  const secondaryArticles = articles
    .filter((a) => a.id !== leadArticle?.id && a.featuredRank === 'secondary')
    .slice(0, 2);
  const developingArticles = articles
    .filter(
      (a) =>
        a.id !== leadArticle?.id &&
        !secondaryArticles.some((s) => s.id === a.id) &&
        a.featuredRank === 'developing'
    )
    .slice(0, 4);

  const mostRead = [...articles]
    .sort((a, b) => (a.mostReadRank || 99) - (b.mostReadRank || 99))
    .slice(0, 5);

  const editorsPicks = articles.filter((a) => a.editorsPick).slice(0, 4);

  const latestNews = [...articles]
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime())
    .slice(0, 6);

  const africaAndKenyaStories = articles.filter(
    (a) =>
      a.category === 'kenya' ||
      a.category === 'africa' ||
      Boolean(a.africaSubregion)
  );

  const filteredRegionStories = africaAndKenyaStories.filter((a) =>
    africaFilter === 'Kenya'
      ? a.category === 'kenya' || a.africaSubregion === 'Kenya'
      : a.africaSubregion === africaFilter || a.category === 'africa'
  );

  const personalizedStories = user
    ? articles
        .filter((a) => user.preferences.preferredCategories.includes(a.category))
        .slice(0, 3)
    : [];

  const activeLive = liveEvents.find((e) => e.isActive) || liveEvents[0];

  const getByCategory = (slugs: CategorySlug[], limit = 3) =>
    articles.filter((a) => slugs.includes(a.category)).slice(0, limit);

  const leadAuthor = authors.find((au) => au.id === leadArticle?.authorId);

  if (!leadArticle) {
    return (
      <div className="mx-auto max-w-[1280px] px-4 py-16 sm:px-6">
        <p className="text-sm text-[#4A5260] dark:text-[#A6B0BF]">No editorial stories available.</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
      {/* Edition Dateline Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DCD7CC] dark:border-[#2C3647] py-3 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-mono-tabular font-medium text-[#171D27] dark:text-[#F2EFE9]">
            {formatEditorialDate(new Date().toISOString())}
          </span>
          <span aria-hidden="true">·</span>
          <span>International &amp; East Africa Edition</span>
          <span aria-hidden="true">·</span>
          <span className="text-[#365B7D] dark:text-[#6B9BC3] font-medium">
            Demonstration Edition
          </span>
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate({ view: 'category', slug: 'kenya' })}
            className="hover:text-[#D65031] dark:hover:text-[#E56848] cursor-pointer"
          >
            Kenya Desk
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'category', slug: 'africa' })}
            className="hover:text-[#D65031] dark:hover:text-[#E56848] cursor-pointer"
          >
            Africa Today
          </button>
          <button
            type="button"
            onClick={() => navigate({ view: 'category', slug: 'world' })}
            className="hover:text-[#D65031] dark:hover:text-[#E56848] cursor-pointer"
          >
            World
          </button>
        </div>
      </div>

      {/* Personalized Desk Strip (when authenticated) */}
      {user && personalizedStories.length > 0 && (
        <section aria-label="Personalized for your desk" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-6">
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
              For Your Desk, {user.name.split(' ')[0]}
            </h2>
            <button
              type="button"
              onClick={() => navigate({ view: 'account' })}
              className="text-xs font-medium text-[#4A5260] dark:text-[#A6B0BF] hover:underline cursor-pointer"
            >
              Edit followed sections
            </button>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {personalizedStories.map((art) => (
              <ArticleCard key={art.id} article={art} variant="compact" showImage={false} />
            ))}
          </div>
        </section>
      )}

      {/* LEAD EDITORIAL SECTION (Asymmetric 12-Column Broadsheet Grid) */}
      <section aria-label="Lead editorial stories" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-8 sm:py-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Dominant Lead Story (7 cols) */}
          <article className="group lg:col-span-7 lg:border-r lg:border-[#DCD7CC] dark:lg:border-[#2C3647] lg:pr-8">
            <button
              type="button"
              onClick={() => navigate({ view: 'article', slug: leadArticle.slug })}
              className="block w-full text-left cursor-pointer"
            >
              <EditorialImage
                src={leadArticle.heroImage}
                alt={leadArticle.heroAlt}
                aspect="16/9"
                priority
                fallbackTheme={leadArticle.fallbackTheme}
                plateTitle={leadArticle.title}
              />
            </button>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
              <button
                type="button"
                onClick={() => navigate({ view: 'category', slug: leadArticle.category })}
                className="font-semibold text-[#D65031] dark:text-[#E56848] hover:underline cursor-pointer"
              >
                {categories.find((c) => c.slug === leadArticle.category)?.name || leadArticle.category}
              </button>
              <span aria-hidden="true">·</span>
              <span>{leadArticle.subcategory}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{formatRelativeOrDate(leadArticle.publishedAt)}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{leadArticle.readingTimeMinutes} min read</span>
            </div>

            <h1 className="mt-2.5 font-serif-editorial text-3xl sm:text-4xl lg:text-[42px] font-bold leading-[1.12] tracking-tight text-[#171D27] dark:text-[#F2EFE9] group-hover:text-[#D65031] dark:group-hover:text-[#E56848] transition-colors">
              <button
                type="button"
                onClick={() => navigate({ view: 'article', slug: leadArticle.slug })}
                className="text-left cursor-pointer"
              >
                {leadArticle.title}
              </button>
            </h1>

            <p className="mt-3 text-base sm:text-lg leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
              {leadArticle.subheadline}
            </p>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#E9E6DF] dark:border-[#212936] pt-3 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
              <span>
                By <strong className="font-semibold text-[#171D27] dark:text-[#F2EFE9]">{leadAuthor?.name || 'Meridian Desk'}</strong> · {leadAuthor?.location || 'Nairobi'}
              </span>
              <button
                type="button"
                onClick={() => navigate({ view: 'article', slug: leadArticle.slug })}
                className="inline-flex items-center gap-1 font-semibold text-[#171D27] dark:text-[#F2EFE9] hover:text-[#D65031] dark:hover:text-[#E56848] cursor-pointer"
              >
                <span>Read full report</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Supporting Secondary + Developing Column (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-1">
              {secondaryArticles.map((art) => (
                <article
                  key={art.id}
                  className="group border-b border-[#DCD7CC] dark:border-[#2C3647] pb-6 last:border-b-0 last:pb-0"
                >
                  <div className="grid gap-4 sm:grid-cols-12 items-start">
                    <div className="sm:col-span-5">
                      <button
                        type="button"
                        onClick={() => navigate({ view: 'article', slug: art.slug })}
                        className="block w-full text-left cursor-pointer"
                      >
                        <EditorialImage
                          src={art.heroImage}
                          alt={art.heroAlt}
                          aspect="4/3"
                          fallbackTheme={art.fallbackTheme}
                          plateTitle={art.title}
                        />
                      </button>
                    </div>
                    <div className="sm:col-span-7">
                      <div className="flex items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                        <span className="font-semibold text-[#D65031] dark:text-[#E56848]">
                          {categories.find((c) => c.slug === art.category)?.name || art.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{formatRelativeOrDate(art.publishedAt)}</span>
                      </div>
                      <h2 className="mt-1.5 font-serif-editorial text-xl font-semibold leading-snug text-[#171D27] dark:text-[#F2EFE9] group-hover:text-[#D65031] dark:group-hover:text-[#E56848] transition-colors">
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'article', slug: art.slug })}
                          className="text-left cursor-pointer"
                        >
                          {art.title}
                        </button>
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF] line-clamp-2">
                        {art.summary}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="border-t border-[#DCD7CC] dark:border-[#2C3647] pt-5">
              <h3 className="mb-2 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                Developing &amp; Top Briefs
              </h3>
              <div>
                {developingArticles.map((art) => (
                  <ArticleCard key={art.id} article={art} variant="compact" showImage={false} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* LIVE DESK + EXTERNAL RSS WIRE */}
      <section aria-label="Live desk and international wire" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-10">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Live Coverage Spotlight */}
          <div className="lg:col-span-7 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E9E6DF] dark:border-[#212936] pb-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D65031] dark:text-[#E56848]">
                <Radio className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Coverage · Demonstration Desk</span>
              </div>
              {activeLive && (
                <span className="font-mono-tabular text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                  Last dispatch {formatEditorialTime(activeLive.lastUpdatedAt)} UTC
                </span>
              )}
            </div>

            {activeLive && (
              <div className="mt-4">
                <h2 className="font-serif-editorial text-2xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'live', slug: activeLive.slug })}
                    className="text-left hover:text-[#D65031] dark:hover:text-[#E56848] cursor-pointer"
                  >
                    {activeLive.title}
                  </button>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                  {activeLive.overview}
                </p>
                <div className="mt-5 space-y-3 border-t border-[#E9E6DF] dark:border-[#212936] pt-4">
                  {activeLive.updates.slice(0, 2).map((u) => (
                    <div key={u.id} className="grid gap-1 sm:grid-cols-12">
                      <div className="sm:col-span-3 font-mono-tabular text-xs text-[#D65031] dark:text-[#E56848]">
                        {formatEditorialTime(u.timestamp)} UTC
                      </div>
                      <div className="sm:col-span-9">
                        <p className="text-sm font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                          {u.headline}
                        </p>
                        <p className="mt-0.5 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                          {u.reporterName} · {u.location}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'live', slug: activeLive.slug })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
                  >
                    <span>Follow Live Updates</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* External Accredited Wire */}
          <div className="lg:col-span-5">
            <div className="mb-3 flex items-center justify-between border-b border-[#DCD7CC] dark:border-[#2C3647] pb-2">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
                Global Wire Feed
              </h2>
              <span className="font-mono-tabular text-[11px] text-[#4A5260] dark:text-[#A6B0BF]">
                {wireStatus === 'live' ? 'External RSS Active' : 'Offline Preview Mode'}
              </span>
            </div>

            {wireStatus === 'live' && wireItems.length > 0 ? (
              <ul className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                {wireItems.slice(0, 4).map((item) => (
                  <li key={item.id} className="py-3">
                    <div className="text-[11px] font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
                      {item.source} · {formatRelativeOrDate(item.publishedAt)}
                    </div>
                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1 inline-flex items-start gap-1.5 text-sm font-medium text-[#171D27] dark:text-[#F2EFE9] hover:text-[#D65031] dark:hover:text-[#E56848]"
                    >
                      <span>{item.title}</span>
                      <ExternalLink className="mt-1 h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="space-y-4">
                <p className="text-xs leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                  Live external RSS feeds are unavailable in this sandboxed preview environment. Below are Meridian’s most recent latest-news dispatches (clearly labeled demonstration editions):
                </p>
                <div className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                  {latestNews.slice(0, 3).map((art) => (
                    <ArticleCard key={art.id} article={art} variant="compact" showImage={false} />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* MOST READ & EDITOR'S PICKS */}
      <section aria-label="Most read and editor picks" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="mb-4 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
              Most Read
            </h2>
            <ol className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
              {mostRead.map((art, index) => (
                <li key={art.id} className="flex items-baseline gap-4 py-3.5">
                  <span className="font-mono-tabular text-xl font-bold text-[#D65031] dark:text-[#E56848]">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[11px] text-[#4A5260] dark:text-[#A6B0BF]">
                      {categories.find((c) => c.slug === art.category)?.name} ·{' '}
                      <span className="font-mono-tabular">{art.readingTimeMinutes} min</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'article', slug: art.slug })}
                      className="mt-1 text-left font-serif-editorial text-base font-semibold leading-snug text-[#171D27] dark:text-[#F2EFE9] hover:text-[#D65031] dark:hover:text-[#E56848] cursor-pointer"
                    >
                      {art.title}
                    </button>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                Editor’s Picks
              </h2>
              <button
                type="button"
                onClick={() => navigate({ view: 'category', slug: 'investigations' })}
                className="text-xs font-semibold text-[#365B7D] dark:text-[#6B9BC3] hover:underline cursor-pointer"
              >
                Investigations &amp; Long Reads →
              </button>
            </div>
            <div className="grid gap-6 sm:grid-cols-2">
              {editorsPicks.map((art) => (
                <ArticleCard key={art.id} article={art} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* KENYA & AFRICA TODAY EDITORIAL SPOTLIGHT */}
      <section aria-label="Kenya and Africa coverage" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#D65031] dark:text-[#E56848]">
              Regional Focus
            </span>
            <h2 className="mt-1 font-serif-editorial text-3xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
              Kenya &amp; Africa Today
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => navigate({ view: 'category', slug: 'kenya' })}
              className="px-3.5 py-1.5 text-xs font-semibold border border-[#DCD7CC] dark:border-[#2C3647] hover:border-[#D65031] text-[#171D27] dark:text-[#F2EFE9] cursor-pointer"
            >
              Kenya Edition
            </button>
            <button
              type="button"
              onClick={() => navigate({ view: 'category', slug: 'africa' })}
              className="px-3.5 py-1.5 text-xs font-semibold border border-[#DCD7CC] dark:border-[#2C3647] hover:border-[#D65031] text-[#171D27] dark:text-[#F2EFE9] cursor-pointer"
            >
              All Africa Desks
            </button>
          </div>
        </div>

        <AfricaCorridorMap
          title="Africa & Kenya Regional Bureaus"
          subtitle="Select a region on the map to filter regional dispatches and bureau reporting"
          source="Meridian Regional Desk Directory"
          selectedRegion={africaFilter}
          onSelectRegion={setAfricaFilter}
        />

        <div className="grid gap-6 md:grid-cols-3">
          {(filteredRegionStories.length > 0 ? filteredRegionStories : africaAndKenyaStories)
            .slice(0, 3)
            .map((art) => (
              <ArticleCard key={art.id} article={art} />
            ))}
        </div>
      </section>

      {/* WORLD, POLITICS & BUSINESS BAND */}
      <section aria-label="World, Politics and Business" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-10">
        <div className="grid gap-10 lg:grid-cols-3">
          {[
            { title: 'World News', slug: 'world' as CategorySlug, items: getByCategory(['world'], 2) },
            { title: 'Politics & Devolution', slug: 'politics' as CategorySlug, items: getByCategory(['politics', 'kenya'], 2) },
            { title: 'Business & Markets', slug: 'business' as CategorySlug, items: getByCategory(['business', 'explainers'], 2) },
          ].map((col) => (
            <div key={col.slug}>
              <div className="mb-4 flex items-baseline justify-between border-b border-[#DCD7CC] dark:border-[#2C3647] pb-2">
                <h2 className="font-serif-editorial text-xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                  {col.title}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'category', slug: col.slug })}
                  className="text-xs font-semibold text-[#365B7D] dark:text-[#6B9BC3] hover:underline cursor-pointer"
                >
                  All →
                </button>
              </div>
              <div className="space-y-6">
                {col.items.map((art, i) => (
                  <ArticleCard
                    key={art.id}
                    article={art}
                    variant={i === 0 ? 'standard' : 'compact'}
                    showImage={i === 0}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* TECHNOLOGY, SCIENCE, CLIMATE & HEALTH */}
      <section aria-label="Technology, Science, Climate and Health" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-10">
        <div className="grid gap-10 lg:grid-cols-3">
          {[
            { title: 'Technology & Innovation', slug: 'technology' as CategorySlug, items: getByCategory(['technology'], 2) },
            { title: 'Science & Discovery', slug: 'science' as CategorySlug, items: getByCategory(['science'], 2) },
            { title: 'Climate, Environment & Health', slug: 'environment' as CategorySlug, items: getByCategory(['environment', 'health'], 2) },
          ].map((col) => (
            <div key={col.slug}>
              <div className="mb-4 flex items-baseline justify-between border-b border-[#DCD7CC] dark:border-[#2C3647] pb-2">
                <h2 className="font-serif-editorial text-xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                  {col.title}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate({ view: 'category', slug: col.slug })}
                  className="text-xs font-semibold text-[#365B7D] dark:text-[#6B9BC3] hover:underline cursor-pointer"
                >
                  All →
                </button>
              </div>
              <div className="space-y-6">
                {col.items.map((art, i) => (
                  <ArticleCard
                    key={art.id}
                    article={art}
                    variant={i === 0 ? 'standard' : 'compact'}
                    showImage={i === 0}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CULTURE, ENTERTAINMENT, SPORT & OPINION/INVESTIGATIONS */}
      <section aria-label="Culture, Sport, Opinion and Investigations" className="border-b border-[#DCD7CC] dark:border-[#2C3647] py-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8 grid gap-8 sm:grid-cols-2">
            {[
              { title: 'Culture & Arts', slug: 'culture' as CategorySlug, items: getByCategory(['culture'], 2) },
              { title: 'Entertainment & Sport', slug: 'sport' as CategorySlug, items: getByCategory(['entertainment', 'sport'], 2) },
            ].map((col) => (
              <div key={col.slug}>
                <div className="mb-4 flex items-baseline justify-between border-b border-[#DCD7CC] dark:border-[#2C3647] pb-2">
                  <h2 className="font-serif-editorial text-xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                    {col.title}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'category', slug: col.slug })}
                    className="text-xs font-semibold text-[#365B7D] dark:text-[#6B9BC3] hover:underline cursor-pointer"
                  >
                    Section →
                  </button>
                </div>
                <div className="space-y-6">
                  {col.items.map((art, i) => (
                    <ArticleCard
                      key={art.id}
                      article={art}
                      variant={i === 0 ? 'standard' : 'compact'}
                      showImage={i === 0}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
              Opinion, Investigations &amp; Explainers
            </h2>
            <p className="mt-1 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
              Signed commentary and document-led reporting are explicitly labeled distinct from news wires.
            </p>
            <div className="mt-4 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
              {getByCategory(['investigations', 'opinion', 'explainers'], 4).map((art) => (
                <ArticleCard key={art.id} article={art} variant="compact" showImage={false} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* VIDEO & PODCASTS SECTION */}
      <section aria-label="Video reports and podcasts" className="py-10">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
              Audio &amp; Visual Desk
            </span>
            <h2 className="mt-1 font-serif-editorial text-3xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
              Video Reports &amp; Podcasts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate({ view: 'multimedia' })}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D65031] dark:text-[#E56848] hover:underline cursor-pointer"
          >
            <span>Open Multimedia Studio</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {multimedia.map((mm) => (
            <div
              key={mm.id}
              className="group flex flex-col justify-between border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-4"
            >
              <div>
                <button
                  type="button"
                  onClick={() =>
                    mm.mediaType === 'audio' ? playAudioItem(mm) : navigate({ view: 'multimedia' })
                  }
                  className="relative block w-full text-left cursor-pointer"
                >
                  <EditorialImage src={mm.thumbnail} alt={mm.title} aspect="16/9" />
                  <span className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#D65031] dark:text-[#E56848]">
                    {mm.mediaType === 'video' ? (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>
                      {mm.format} · <span className="font-mono-tabular">{mm.durationLabel}</span>
                    </span>
                  </span>
                </button>
                <h3 className="mt-2 font-serif-editorial text-lg font-semibold leading-snug text-[#171D27] dark:text-[#F2EFE9]">
                  <button
                    type="button"
                    onClick={() =>
                      mm.mediaType === 'audio' ? playAudioItem(mm) : navigate({ view: 'multimedia' })
                    }
                    className="text-left hover:text-[#D65031] dark:hover:text-[#E56848] cursor-pointer"
                  >
                    {mm.title}
                  </button>
                </h3>
              </div>
              <p className="mt-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">{mm.hostOrProducer}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
