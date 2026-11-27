import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Bookmark,
  Check,
  Copy,
  Share2,
  Type,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EditorialImage } from '../components/EditorialImage';
import { ArticleCard } from '../components/ArticleCard';
import {
  AfricaCorridorMap,
  BeforeAfterComparison,
  EditorialChart,
  FaqExplainerBlock,
  InteractiveTimeline,
  PrimaryDocumentViewer,
} from '../components/DataVisualizations';
import { formatEditorialDate, formatEditorialTime } from '../utils/formatters';
import { api } from '../services/api';

export function ArticlePage({ slug }: { slug: string }) {
  const {
    articles,
    authors,
    categories,
    navigate,
    isBookmarked,
    toggleBookmark,
    recordArticleVisit,
    user,
    authToken,
    showToast,
    refreshEditorialData,
  } = useApp();

  const [fontSize, setFontSize] = useState<'sm' | 'md' | 'lg'>('md');
  const [readingMode, setReadingMode] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);

  const article = articles.find((a) => a.slug === slug);
  const author = authors.find((au) => au.id === article?.authorId);
  const category = categories.find((c) => c.slug === article?.category);

  useEffect(() => {
    if (article) {
      recordArticleVisit(article.id);
    }
  }, [article?.id]);

  useEffect(() => {
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      setScrollProgress(Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!article) {
    return (
      <div className="mx-auto max-w-[780px] px-4 py-16 text-center">
        <h1 className="font-serif-editorial text-3xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
          Story Not Found
        </h1>
        <p className="mt-2 text-sm text-[#4A5260] dark:text-[#A6B0BF]">
          This dispatch may have moved or been archived.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: 'home' })}
          className="mt-6 px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
        >
          Return to Front Page
        </button>
      </div>
    );
  }

  const saved = isBookmarked(article.id);

  const relatedArticles = articles
    .filter((a) => article.relatedIds.includes(a.id) || (a.id !== article.id && a.category === article.category))
    .slice(0, 3);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      showToast('Article link copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Unable to copy automatically');
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: article.title,
          text: article.summary,
          url: window.location.href,
        });
        return;
      } catch {
        // user cancelled or unavailable
      }
    }
    handleCopyLink();
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !commentText.trim()) return;
    setSubmittingComment(true);
    try {
      await api.postComment(authToken, article.id, commentText.trim());
      setCommentText('');
      showToast('Reader note published.');
      await refreshEditorialData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to post note.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const bodyFontClass =
    fontSize === 'sm'
      ? 'text-[16px] leading-[1.7]'
      : fontSize === 'lg'
        ? 'text-[20px] leading-[1.82]'
        : 'text-[18px] leading-[1.78]';

  let firstParagraphSeen = false;

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'NewsArticle',
    headline: article.title,
    description: article.summary,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt || article.publishedAt,
    author: {
      '@type': 'Person',
      name: author?.name || 'Meridian Desk',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Meridian',
    },
  };

  return (
    <article className="relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Reading Progress Bar */}
      <div
        aria-hidden="true"
        className="fixed left-0 top-14 z-30 h-0.5 bg-[#D65031] dark:bg-[#E56848] transition-[width] duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      <div className="mx-auto max-w-[1140px] px-4 py-8 sm:px-6 sm:py-12">
        {/* Article Header */}
        <header className="mx-auto max-w-[780px]">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            <button
              type="button"
              onClick={() => navigate({ view: 'category', slug: article.category })}
              className="font-semibold text-[#D65031] dark:text-[#E56848] hover:underline cursor-pointer"
            >
              {category?.name || article.category}
            </button>
            <span aria-hidden="true">·</span>
            <span>{article.subcategory}</span>
            {article.format === 'opinion' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#365B7D] dark:text-[#6B9BC3]">
                  Signed Opinion
                </span>
              </>
            )}
            {article.format === 'investigation' && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold text-[#365B7D] dark:text-[#6B9BC3]">
                  Investigation
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{article.readingTimeMinutes} min read</span>
          </div>

          <h1 className="mt-3 font-serif-editorial text-3xl sm:text-4xl lg:text-[46px] font-bold leading-[1.12] tracking-tight text-[#171D27] dark:text-[#F2EFE9]">
            {article.title}
          </h1>

          <p className="mt-4 text-lg sm:text-xl leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
            {article.subheadline}
          </p>

          {/* Author & Toolbar Row */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-[#DCD7CC] dark:border-[#2C3647] py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[#DCD7CC] dark:border-[#2C3647] bg-[#E9E6DF] dark:bg-[#212936] font-serif-editorial text-sm font-bold text-[#171D27] dark:text-[#F2EFE9]">
                {author?.initials || 'MD'}
              </div>
              <div className="text-xs">
                <div className="font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                  {author?.name || 'Meridian Editorial Desk'} ·{' '}
                  <span className="font-normal text-[#4A5260] dark:text-[#A6B0BF]">
                    {author?.role || 'Correspondent'}
                  </span>
                </div>
                <div className="mt-0.5 font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
                  Published {formatEditorialDate(article.publishedAt)}
                  {article.updatedAt &&
                    ` · Updated ${formatEditorialDate(article.updatedAt)} ${formatEditorialTime(article.updatedAt)} UTC`}
                </div>
              </div>
            </div>

            {/* Interactive Reading Controls */}
            <div className="flex flex-wrap items-center gap-2">
              <div
                role="group"
                aria-label="Adjust reading text size"
                className="inline-flex items-center border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27]"
              >
                <Type className="ml-2.5 h-3.5 w-3.5 text-[#4A5260] dark:text-[#A6B0BF]" aria-hidden="true" />
                {(['sm', 'md', 'lg'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontSize(sz)}
                    className={`px-2 py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                      fontSize === sz
                        ? 'text-[#D65031] dark:text-[#E56848]'
                        : 'text-[#4A5260] dark:text-[#A6B0BF]'
                    }`}
                  >
                    {sz}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setReadingMode((p) => !p)}
                aria-pressed={readingMode}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                  readingMode
                    ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                    : 'border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] text-[#171D27] dark:text-[#F2EFE9]'
                }`}
              >
                <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{readingMode ? 'Exit Focus' : 'Reading Mode'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleBookmark(article.id)}
                aria-label={saved ? 'Remove bookmark' : 'Bookmark article'}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
              >
                <Bookmark className={`h-3.5 w-3.5 ${saved ? 'fill-current text-[#D65031]' : ''}`} />
                <span>{saved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyLink}
                aria-label="Copy link"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-[#5C6F60]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              <button
                type="button"
                onClick={handleShare}
                aria-label="Share story"
                className="inline-flex h-8 w-8 items-center justify-center border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
              >
                <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <p className="mt-3 font-mono-tabular text-[11px] text-[#365B7D] dark:text-[#6B9BC3]">
            {article.editionNote}
          </p>
        </header>

        {/* Hero Visual */}
        <div className="mx-auto mt-8 max-w-[960px]">
          <EditorialImage
            src={article.heroImage}
            alt={article.heroAlt}
            aspect="16/9"
            priority
            fallbackTheme={article.fallbackTheme}
            plateTitle={article.title}
            caption={article.heroCaption}
            credit={article.heroCredit}
          />
        </div>

        {/* Key Statistics Strip (when provided) */}
        {article.keyStats && article.keyStats.length > 0 && (
          <div className="mx-auto mt-8 grid max-w-[780px] gap-4 border-y border-[#DCD7CC] dark:border-[#2C3647] py-5 sm:grid-cols-3">
            {article.keyStats.map((stat) => (
              <div key={stat.label}>
                <div className="text-xs font-medium text-[#4A5260] dark:text-[#A6B0BF]">
                  {stat.label}
                </div>
                <div className="mt-1 font-mono-tabular text-2xl font-bold text-[#D65031] dark:text-[#E56848]">
                  {stat.value}
                </div>
                <div className="mt-0.5 text-[11px] leading-snug text-[#4A5260] dark:text-[#A6B0BF]">
                  {stat.context}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Asymmetric Article Body + Optional Margin Rail */}
        <div className={`mx-auto mt-10 ${readingMode ? 'max-w-[68ch]' : 'grid max-w-[1040px] gap-12 lg:grid-cols-12'}`}>
          <div className={readingMode ? 'w-full' : 'lg:col-span-8 max-w-[68ch]'}>
            <div className="space-y-6 font-serif-editorial text-[#171D27] dark:text-[#F2EFE9]">
              {article.blocks.map((block, index) => {
                if (block.type === 'paragraph') {
                  const applyDropCap = !firstParagraphSeen;
                  firstParagraphSeen = true;
                  return (
                    <p
                      key={index}
                      className={`${bodyFontClass} ${
                        applyDropCap
                          ? 'first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif-editorial first-letter:text-5xl first-letter:font-bold first-letter:leading-none first-letter:text-[#D65031] dark:first-letter:text-[#E56848]'
                          : ''
                      }`}
                    >
                      {block.text}
                    </p>
                  );
                }
                if (block.type === 'heading') {
                  return (
                    <h2
                      key={index}
                      className="pt-4 font-serif-editorial text-2xl font-bold leading-snug text-[#171D27] dark:text-[#F2EFE9]"
                    >
                      {block.text}
                    </h2>
                  );
                }
                if (block.type === 'pullquote') {
                  return (
                    <blockquote
                      key={index}
                      className="my-8 border-y border-[#DCD7CC] dark:border-[#2C3647] py-6 text-center"
                    >
                      <p className="font-serif-editorial text-2xl sm:text-3xl italic leading-snug text-[#171D27] dark:text-[#F2EFE9]">
                        “{block.quote}”
                      </p>
                      {block.attribution && (
                        <footer className="mt-3 font-sans text-xs font-medium tracking-wider uppercase text-[#4A5260] dark:text-[#A6B0BF]">
                          {block.attribution}
                        </footer>
                      )}
                    </blockquote>
                  );
                }
                if (block.type === 'image') {
                  return (
                    <div key={index} className="my-8 font-sans">
                      <EditorialImage
                        src={block.src}
                        alt={block.alt}
                        aspect="4/3"
                        fallbackTheme={block.fallbackTheme}
                        caption={block.caption}
                        credit={block.credit}
                      />
                    </div>
                  );
                }
                if (block.type === 'chart') {
                  return (
                    <div key={index} className="font-sans">
                      <EditorialChart block={block} />
                    </div>
                  );
                }
                if (block.type === 'map') {
                  return (
                    <div key={index} className="font-sans">
                      <AfricaCorridorMap
                        title={block.title}
                        subtitle={block.subtitle}
                        source={block.source}
                      />
                    </div>
                  );
                }
                if (block.type === 'comparison') {
                  return (
                    <div key={index} className="font-sans">
                      <BeforeAfterComparison {...block} />
                    </div>
                  );
                }
                if (block.type === 'timeline') {
                  return (
                    <div key={index} className="font-sans">
                      <InteractiveTimeline {...block} />
                    </div>
                  );
                }
                if (block.type === 'document') {
                  return (
                    <div key={index} className="font-sans">
                      <PrimaryDocumentViewer record={block.record} />
                    </div>
                  );
                }
                if (block.type === 'faq') {
                  return (
                    <div key={index} className="font-sans">
                      <FaqExplainerBlock title={block.title} items={block.items} />
                    </div>
                  );
                }
                return null;
              })}
            </div>

            {/* Author Biography */}
            {author && (
              <section className="mt-12 border-t border-[#DCD7CC] dark:border-[#2C3647] pt-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] font-serif-editorial text-base font-bold text-[#171D27] dark:text-[#F2EFE9]">
                    {author.initials}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                      {author.name} ·{' '}
                      <span className="font-normal text-[#4A5260] dark:text-[#A6B0BF]">
                        {author.role} ({author.location})
                      </span>
                    </div>
                    <p className="mt-1 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                      {author.bio}
                    </p>
                  </div>
                </div>
              </section>
            )}

            {/* Moderated Reader Notes */}
            <section className="mt-12 border-t border-[#DCD7CC] dark:border-[#2C3647] pt-8">
              <h3 className="font-serif-editorial text-2xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                Reader Notes ({article.comments.length})
              </h3>
              <p className="mt-1 text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                Comments require a verified Meridian reader session and are moderated to preserve constructive editorial dialogue.
              </p>

              {user ? (
                <form onSubmit={handleCommentSubmit} className="mt-4 space-y-3">
                  <textarea
                    rows={3}
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Add an informed perspective or regional context..."
                    className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-3 text-sm text-[#171D27] dark:text-[#F2EFE9]"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || commentText.trim().length < 6}
                    className="px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] disabled:opacity-40 cursor-pointer"
                  >
                    {submittingComment ? 'Posting...' : 'Post Reader Note'}
                  </button>
                </form>
              ) : (
                <div className="mt-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-4 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                    Sign in to your Meridian reader account to join the discussion.
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate({ view: 'account' })}
                    className="px-3.5 py-1.5 text-xs font-semibold bg-[#D65031] text-white cursor-pointer"
                  >
                    Sign In
                  </button>
                </div>
              )}

              <div className="mt-6 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                {article.comments.map((c) => (
                  <div key={c.id} className="py-4">
                    <div className="flex items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                        {c.authorName} ·{' '}
                        <span className="font-normal text-[#4A5260] dark:text-[#A6B0BF]">
                          {c.authorLocation}
                        </span>
                      </span>
                      <span className="font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
                        {formatEditorialDate(c.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                      {c.body}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Margin Sidebar (hidden in Reading Mode) */}
          {!readingMode && (
            <aside className="lg:col-span-4 space-y-8">
              <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                  Topics in This Report
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {article.tags.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => navigate({ view: 'search', query: tag })}
                      className="px-2.5 py-1 text-xs border border-[#DCD7CC] dark:border-[#2C3647] text-[#171D27] dark:text-[#F2EFE9] hover:border-[#D65031] cursor-pointer"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
                <h3 className="mb-3 font-sans text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
                  Recommended Coverage
                </h3>
                <div className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                  {relatedArticles.map((rel) => (
                    <ArticleCard key={rel.id} article={rel} variant="compact" showImage={false} />
                  ))}
                </div>
              </div>
            </aside>
          )}
        </div>
      </div>
    </article>
  );
}
