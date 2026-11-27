import React, { useMemo, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ArticleCard } from '../components/ArticleCard';
import type { CategorySlug } from '../types/editorial';

const POPULAR_SEARCHES = ['Kenya', 'Geothermal', 'Nairobi', 'Geneva', 'Mombasa', 'Lamu', 'Photonics'];

export function SearchPage({ initialQuery = '' }: { initialQuery?: string }) {
  const { articles, authors, categories, recentSearches, addRecentSearch } = useApp();
  const [query, setQuery] = useState(initialQuery);
  const [categoryFilter, setCategoryFilter] = useState<CategorySlug | 'all'>('all');
  const [dateRange, setDateRange] = useState<'all' | '24h' | '7d' | '30d'>('all');
  const [sortBy, setSortBy] = useState<'relevance' | 'newest'>('relevance');

  const trimmed = query.trim().toLowerCase();

  const suggestions = useMemo(() => {
    if (!trimmed || trimmed.length < 2) return [];
    const terms = new Set<string>();
    articles.forEach((a) => {
      if (a.title.toLowerCase().includes(trimmed)) terms.add(a.title);
      a.tags.forEach((t) => {
        if (t.toLowerCase().includes(trimmed)) terms.add(t);
      });
    });
    return Array.from(terms).slice(0, 5);
  }, [articles, trimmed]);

  const results = useMemo(() => {
    const now = Date.now();
    const scored = articles
      .filter((a) => {
        if (categoryFilter !== 'all' && a.category !== categoryFilter) return false;
        if (dateRange !== 'all') {
          const ageHours = (now - new Date(a.publishedAt).getTime()) / (1000 * 60 * 60);
          if (dateRange === '24h' && ageHours > 24) return false;
          if (dateRange === '7d' && ageHours > 24 * 7) return false;
          if (dateRange === '30d' && ageHours > 24 * 30) return false;
        }
        return true;
      })
      .map((a) => {
        if (!trimmed) return { article: a, score: 1 };
        let score = 0;
        const author = authors.find((au) => au.id === a.authorId);
        const cat = categories.find((c) => c.slug === a.category);
        if (a.title.toLowerCase().includes(trimmed)) score += 10;
        if (a.subheadline.toLowerCase().includes(trimmed)) score += 6;
        if (a.summary.toLowerCase().includes(trimmed)) score += 4;
        if (a.tags.some((t) => t.toLowerCase().includes(trimmed))) score += 5;
        if (a.subcategory.toLowerCase().includes(trimmed)) score += 4;
        if (cat?.name.toLowerCase().includes(trimmed)) score += 4;
        if (author?.name.toLowerCase().includes(trimmed)) score += 5;
        if (
          a.blocks.some(
            (b) =>
              (b.type === 'paragraph' || b.type === 'heading') &&
              b.text.toLowerCase().includes(trimmed)
          )
        ) {
          score += 2;
        }
        return { article: a, score };
      })
      .filter((item) => item.score > 0);

    scored.sort((x, y) => {
      if (sortBy === 'newest' || !trimmed) {
        return new Date(y.article.publishedAt).getTime() - new Date(x.article.publishedAt).getTime();
      }
      if (y.score !== x.score) return y.score - x.score;
      return new Date(y.article.publishedAt).getTime() - new Date(x.article.publishedAt).getTime();
    });

    return scored.map((s) => s.article);
  }, [articles, authors, categories, categoryFilter, dateRange, sortBy, trimmed]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) addRecentSearch(query.trim());
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="border-b border-[#DCD7CC] dark:border-[#2C3647] pb-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
          Discovery &amp; Archive
        </span>
        <h1 className="mt-2 font-serif-editorial text-4xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
          Search Meridian
        </h1>

        <form onSubmit={handleSubmit} className="mt-5 flex max-w-2xl gap-2">
          <div className="relative flex-1">
            <SearchIcon
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5260] dark:text-[#A6B0BF]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search headlines, topics, Kenya, authors, investigations..."
              aria-label="Search Meridian coverage"
              className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] py-2.5 pl-10 pr-4 text-sm text-[#171D27] dark:text-[#F2EFE9]"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-[#4A5260] dark:text-[#A6B0BF]">Suggestions:</span>
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => {
                  setQuery(s);
                  addRecentSearch(s);
                }}
                className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] px-2.5 py-1 text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Filters */}
        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs">
          <label className="flex items-center gap-2 text-[#4A5260] dark:text-[#A6B0BF]">
            <span>Section:</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value as CategorySlug | 'all')}
              className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] px-2.5 py-1.5 text-[#171D27] dark:text-[#F2EFE9]"
            >
              <option value="all">All Sections</option>
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-[#4A5260] dark:text-[#A6B0BF]">
            <span>Timeframe:</span>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as 'all' | '24h' | '7d' | '30d')}
              className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] px-2.5 py-1.5 text-[#171D27] dark:text-[#F2EFE9]"
            >
              <option value="all">All Dates</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>
          </label>

          <label className="flex items-center gap-2 text-[#4A5260] dark:text-[#A6B0BF]">
            <span>Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'relevance' | 'newest')}
              className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] px-2.5 py-1.5 text-[#171D27] dark:text-[#F2EFE9]"
            >
              <option value="relevance">Relevance</option>
              <option value="newest">Newest First</option>
            </select>
          </label>
        </div>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="mb-4 font-mono-tabular text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            {results.length} {results.length === 1 ? 'result' : 'results'}
            {trimmed ? ` for “${query.trim()}”` : ''}
          </div>

          {results.length > 0 ? (
            <div>
              {results.map((art) => (
                <ArticleCard key={art.id} article={art} variant="horizontal" />
              ))}
            </div>
          ) : (
            <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-8">
              <h2 className="font-serif-editorial text-xl font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                No matching reports found
              </h2>
              <p className="mt-2 text-sm text-[#4A5260] dark:text-[#A6B0BF]">
                Try broadening your keywords, clearing section filters, or choosing a popular topic on the right.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategoryFilter('all');
                  setDateRange('all');
                }}
                className="mt-4 px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
              >
                Reset Search &amp; Filters
              </button>
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 space-y-6">
          <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
              Recent Searches
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {recentSearches.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => setQuery(item)}
                  className="border border-[#DCD7CC] dark:border-[#2C3647] px-2.5 py-1 text-xs text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>

          <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
            <h2 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
              Popular Topics
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {POPULAR_SEARCHES.map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setQuery(item);
                    addRecentSearch(item);
                  }}
                  className="border border-[#DCD7CC] dark:border-[#2C3647] px-2.5 py-1 text-xs text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
