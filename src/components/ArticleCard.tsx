import React from 'react';
import { Bookmark } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Article } from '../types/editorial';
import { formatRelativeOrDate } from '../utils/formatters';
import { EditorialImage } from './EditorialImage';

interface ArticleCardProps {
  article: Article;
  variant?: 'standard' | 'compact' | 'horizontal';
  showImage?: boolean;
}

export function ArticleCard({
  article,
  variant = 'standard',
  showImage = true,
}: ArticleCardProps) {
  const { navigate, authors, categories, isBookmarked, toggleBookmark } = useApp();
  const author = authors.find((a) => a.id === article.authorId);
  const category = categories.find((c) => c.slug === article.category);
  const saved = isBookmarked(article.id);

  const openArticle = () => navigate({ view: 'article', slug: article.slug });

  if (variant === 'compact') {
    return (
      <article className="group border-b border-[#DCD7CC] dark:border-[#2C3647] py-4 last:border-b-0">
        <div className="flex items-center justify-between gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
          <div className="flex items-center gap-2 min-w-0 truncate">
            <span className="font-semibold text-[#D65031] dark:text-[#E56848]">
              {category?.name || article.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{formatRelativeOrDate(article.publishedAt)}</span>
          </div>
          <button
            type="button"
            onClick={() => toggleBookmark(article.id)}
            aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
            className="p-1 text-[#4A5260] dark:text-[#A6B0BF] hover:text-[#D65031] cursor-pointer"
          >
            <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current text-[#D65031]' : ''}`} />
          </button>
        </div>
        <h3 className="mt-1.5 font-serif-editorial text-lg font-semibold leading-snug text-[#171D27] dark:text-[#F2EFE9] group-hover:text-[#D65031] dark:group-hover:text-[#E56848] transition-colors">
          <button type="button" onClick={openArticle} className="text-left cursor-pointer">
            {article.title}
          </button>
        </h3>
        <p className="mt-1.5 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF] line-clamp-2">
          {article.summary}
        </p>
      </article>
    );
  }

  if (variant === 'horizontal') {
    return (
      <article className="group grid gap-5 border-b border-[#DCD7CC] dark:border-[#2C3647] py-6 sm:grid-cols-12 last:border-b-0">
        {showImage && (
          <div className="sm:col-span-5">
            <button type="button" onClick={openArticle} className="block w-full text-left cursor-pointer">
              <EditorialImage
                src={article.heroImage}
                alt={article.heroAlt}
                aspect="4/3"
                fallbackTheme={article.fallbackTheme}
                plateTitle={article.title}
              />
            </button>
          </div>
        )}
        <div className={showImage ? 'sm:col-span-7 flex flex-col justify-between' : 'sm:col-span-12'}>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
              <span className="font-semibold text-[#D65031] dark:text-[#E56848]">
                {category?.name || article.category}
              </span>
              {article.format === 'opinion' && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#365B7D] dark:text-[#6B9BC3]">Opinion</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{article.subcategory}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{article.readingTimeMinutes} min read</span>
            </div>
            <h3 className="mt-2 font-serif-editorial text-xl sm:text-2xl font-semibold leading-snug text-[#171D27] dark:text-[#F2EFE9] group-hover:text-[#D65031] dark:group-hover:text-[#E56848] transition-colors">
              <button type="button" onClick={openArticle} className="text-left cursor-pointer">
                {article.title}
              </button>
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
              {article.summary}
            </p>
          </div>
          <div className="mt-4 flex items-center justify-between text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            <span>
              By <strong className="font-medium text-[#171D27] dark:text-[#F2EFE9]">{author?.name || 'Meridian Desk'}</strong> ·{' '}
              <span className="font-mono-tabular">{formatRelativeOrDate(article.publishedAt)}</span>
            </span>
            <button
              type="button"
              onClick={() => toggleBookmark(article.id)}
              aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
              className="p-1.5 hover:text-[#D65031] cursor-pointer"
            >
              <Bookmark className={`h-4 w-4 ${saved ? 'fill-current text-[#D65031]' : ''}`} />
            </button>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col justify-between">
      <div>
        {showImage && (
          <button type="button" onClick={openArticle} className="mb-3 block w-full text-left cursor-pointer">
            <EditorialImage
              src={article.heroImage}
              alt={article.heroAlt}
              aspect="4/3"
              fallbackTheme={article.fallbackTheme}
              plateTitle={article.title}
            />
          </button>
        )}
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
          <span className="font-semibold text-[#D65031] dark:text-[#E56848]">
            {category?.name || article.category}
          </span>
          {article.format === 'opinion' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#365B7D] dark:text-[#6B9BC3]">Opinion</span>
            </>
          )}
          {article.format === 'investigation' && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-[#365B7D] dark:text-[#6B9BC3]">Investigation</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span className="font-mono-tabular">{formatRelativeOrDate(article.publishedAt)}</span>
        </div>
        <h3 className="mt-2 font-serif-editorial text-xl font-semibold leading-snug text-[#171D27] dark:text-[#F2EFE9] group-hover:text-[#D65031] dark:group-hover:text-[#E56848] transition-colors">
          <button type="button" onClick={openArticle} className="text-left cursor-pointer">
            {article.title}
          </button>
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
          {article.summary}
        </p>
      </div>
      <div className="mt-3 flex items-center justify-between pt-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
        <span>
          {author?.name || 'Meridian Desk'} ·{' '}
          <span className="font-mono-tabular">{article.readingTimeMinutes} min</span>
        </span>
        <button
          type="button"
          onClick={() => toggleBookmark(article.id)}
          aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
          className="p-1.5 hover:text-[#D65031] cursor-pointer"
        >
          <Bookmark className={`h-4 w-4 ${saved ? 'fill-current text-[#D65031]' : ''}`} />
        </button>
      </div>
    </article>
  );
}
