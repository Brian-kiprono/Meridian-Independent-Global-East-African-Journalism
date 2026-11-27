import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { ArticleCard } from '../components/ArticleCard';
import { EditorialImage } from '../components/EditorialImage';
import { AfricaCorridorMap } from '../components/DataVisualizations';
import type { AfricaSubregion, CategorySlug } from '../types/editorial';
import { formatRelativeOrDate } from '../utils/formatters';

export function CategoryPage({ slug }: { slug: CategorySlug }) {
  const { articles, categories, authors, navigate } = useApp();
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [africaRegion, setAfricaRegion] = useState<AfricaSubregion>('Kenya');

  useEffect(() => {
    setSelectedSubcategory('All');
    if (slug === 'kenya') setAfricaRegion('Kenya');
  }, [slug]);

  const categoryMeta = categories.find((c) => c.slug === slug);

  const categoryArticles = articles.filter((a) => {
    if (slug === 'africa') {
      return a.category === 'africa' || a.category === 'kenya' || Boolean(a.africaSubregion);
    }
    return a.category === slug;
  });

  const filtered = categoryArticles.filter((a) => {
    const subOk = selectedSubcategory === 'All' || a.subcategory === selectedSubcategory;
    const regionOk =
      slug !== 'africa' ||
      selectedSubcategory !== 'All' ||
      a.africaSubregion === africaRegion ||
      (africaRegion === 'Kenya' && a.category === 'kenya') ||
      a.category === 'africa';
    return subOk && regionOk;
  });

  const featured = filtered[0] || categoryArticles[0];
  const rest = filtered.filter((a) => a.id !== featured?.id);

  // Editorial recommendations from adjacent sections
  const recommended = articles
    .filter((a) => a.category !== slug && a.editorsPick)
    .slice(0, 4);

  const trending = [...articles]
    .sort((a, b) => (a.mostReadRank || 99) - (b.mostReadRank || 99))
    .slice(0, 4);

  const featuredAuthor = authors.find((au) => au.id === featured?.authorId);

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
      {/* Category Header */}
      <header className="border-b border-[#DCD7CC] dark:border-[#2C3647] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
          <button
            type="button"
            onClick={() => navigate({ view: 'home' })}
            className="hover:text-[#D65031] cursor-pointer"
          >
            Front Page
          </button>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[#D65031] dark:text-[#E56848]">
            {categoryMeta?.name || slug}
          </span>
        </div>

        <h1 className="mt-2 font-serif-editorial text-4xl sm:text-5xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
          {categoryMeta?.name || slug}
        </h1>
        <p className="mt-2 max-w-2xl text-base leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
          {categoryMeta?.description ||
            'Independent reporting, analysis, and verified context from Meridian desks.'}
        </p>

        {slug === 'opinion' && (
          <div className="mt-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-4 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            <strong className="text-[#171D27] dark:text-[#F2EFE9]">Editorial Boundary:</strong>{' '}
            Articles in Opinion reflect the signed perspectives of editorial board writers and guest
            contributors, distinct from Meridian’s news reporting.
          </div>
        )}

        {/* Subcategory Filter Buttons */}
        {categoryMeta && categoryMeta.subcategories.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {['All', ...categoryMeta.subcategories].map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubcategory(sub)}
                className={`px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  selectedSubcategory === sub
                    ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                    : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#171D27] dark:hover:text-[#F2EFE9]'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Dedicated Africa & Kenya Interactive Map */}
      {(slug === 'africa' || slug === 'kenya') && (
        <AfricaCorridorMap
          title={
            slug === 'kenya'
              ? 'Kenya & East African Regional Corridors'
              : 'Pan-African Regional Bureaus'
          }
          subtitle="Click a region to inspect bureau focus across Kenya, East, West, Central, Southern, and North Africa"
          source="Meridian Africa Desk Directory"
          selectedRegion={africaRegion}
          onSelectRegion={setAfricaRegion}
        />
      )}

      {/* Main Content + Trending Sidebar */}
      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          {featured ? (
            <article className="group border-b border-[#DCD7CC] dark:border-[#2C3647] pb-8">
              <button
                type="button"
                onClick={() => navigate({ view: 'article', slug: featured.slug })}
                className="block w-full text-left cursor-pointer"
              >
                <EditorialImage
                  src={featured.heroImage}
                  alt={featured.heroAlt}
                  aspect="16/9"
                  fallbackTheme={featured.fallbackTheme}
                  plateTitle={featured.title}
                />
              </button>
              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                <span className="font-semibold text-[#D65031] dark:text-[#E56848]">
                  Featured in {categoryMeta?.name || slug}
                </span>
                <span aria-hidden="true">·</span>
                <span>{featured.subcategory}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">{formatRelativeOrDate(featured.publishedAt)}</span>
              </div>
              <h2 className="mt-2 font-serif-editorial text-2xl sm:text-3xl font-bold leading-snug text-[#171D27] dark:text-[#F2EFE9] group-hover:text-[#D65031] dark:group-hover:text-[#E56848] transition-colors">
                <button
                  type="button"
                  onClick={() => navigate({ view: 'article', slug: featured.slug })}
                  className="text-left cursor-pointer"
                >
                  {featured.title}
                </button>
              </h2>
              <p className="mt-2 text-base leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                {featured.subheadline}
              </p>
              <p className="mt-3 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                By <strong className="text-[#171D27] dark:text-[#F2EFE9]">{featuredAuthor?.name || 'Meridian Desk'}</strong> ·{' '}
                <span className="font-mono-tabular">{featured.readingTimeMinutes} min read</span>
              </p>
            </article>
          ) : (
            <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-8 text-center">
              <p className="text-sm text-[#4A5260] dark:text-[#A6B0BF]">
                No stories published yet under this filter. Explore recommended coverage alongside.
              </p>
            </div>
          )}

          {rest.length > 0 && (
            <div className="mt-2">
              {rest.map((art) => (
                <ArticleCard key={art.id} article={art} variant="horizontal" />
              ))}
            </div>
          )}

          {/* Related Coverage */}
          <section className="mt-10 border-t border-[#DCD7CC] dark:border-[#2C3647] pt-8">
            <h3 className="mb-5 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
              Related &amp; Cross-Desk Coverage
            </h3>
            <div className="grid gap-6 sm:grid-cols-2">
              {recommended.slice(0, 2).map((art) => (
                <ArticleCard key={art.id} article={art} />
              ))}
            </div>
          </section>
        </div>

        <aside className="lg:col-span-4 space-y-8">
          <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
            <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
              Trending Across Meridian
            </h3>
            <div className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
              {trending.map((art) => (
                <ArticleCard key={art.id} article={art} variant="compact" showImage={false} />
              ))}
            </div>
          </div>

          <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
            <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
              Editorial Recommendations
            </h3>
            <div className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
              {recommended.slice(2, 4).map((art) => (
                <ArticleCard key={art.id} article={art} variant="compact" showImage={false} />
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
