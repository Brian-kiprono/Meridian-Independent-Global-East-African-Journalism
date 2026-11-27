export type UserRole = 'admin' | 'editor' | 'journalist' | 'contributor' | 'reader';

export type ArticleFormat =
  | 'report'
  | 'investigation'
  | 'explainer'
  | 'opinion'
  | 'analysis'
  | 'dispatch';

export type ArticleStatus = 'published' | 'draft' | 'scheduled';

export type CategorySlug =
  | 'world'
  | 'africa'
  | 'kenya'
  | 'politics'
  | 'business'
  | 'technology'
  | 'science'
  | 'health'
  | 'environment'
  | 'culture'
  | 'entertainment'
  | 'sport'
  | 'opinion'
  | 'investigations'
  | 'explainers';

export type AfricaSubregion =
  | 'Kenya'
  | 'East Africa'
  | 'West Africa'
  | 'Central Africa'
  | 'Southern Africa'
  | 'North Africa';

export interface CategoryMeta {
  slug: CategorySlug;
  name: string;
  description: string;
  subcategories: string[];
  accentTone: 'persimmon' | 'blue' | 'sage' | 'ink';
}

export interface Author {
  id: string;
  name: string;
  role: string;
  desk: string;
  bio: string;
  location: string;
  initials: string;
}

export interface ChartSeriesPoint {
  label: string;
  value: number;
  secondaryValue?: number;
}

export interface ArticleChartBlock {
  type: 'chart';
  chartType: 'line' | 'bar' | 'donut';
  title: string;
  subtitle: string;
  unit: string;
  source: string;
  dateLabel: string;
  isIllustrative: boolean;
  explanatoryNote: string;
  primaryLabel: string;
  secondaryLabel?: string;
  data: ChartSeriesPoint[];
}

export interface ArticleTimelineEvent {
  year: string;
  title: string;
  detail: string;
}

export interface ArticleDocumentRecord {
  id: string;
  title: string;
  archiveRef: string;
  date: string;
  summary: string;
  excerpt: string;
  annotation: string;
}

export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'pullquote'; quote: string; attribution?: string }
  | { type: 'image'; src: string; alt: string; caption: string; credit: string; fallbackTheme?: string }
  | ArticleChartBlock
  | { type: 'timeline'; title: string; subtitle: string; events: ArticleTimelineEvent[] }
  | {
      type: 'map';
      title: string;
      subtitle: string;
      source: string;
      isIllustrative: boolean;
    }
  | {
      type: 'comparison';
      title: string;
      leftLabel: string;
      rightLabel: string;
      leftDetail: string;
      rightDetail: string;
      leftMetric: string;
      rightMetric: string;
    }
  | {
      type: 'faq';
      title: string;
      items: { question: string; answer: string }[];
    }
  | {
      type: 'document';
      record: ArticleDocumentRecord;
    };

export interface ArticleComment {
  id: string;
  authorName: string;
  authorLocation: string;
  createdAt: string;
  body: string;
  status: 'approved' | 'pending';
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  subheadline: string;
  summary: string;
  category: CategorySlug;
  subcategory: string;
  africaSubregion?: AfricaSubregion;
  format: ArticleFormat;
  status: ArticleStatus;
  featuredRank: 'lead' | 'secondary' | 'developing' | 'standard';
  editorsPick: boolean;
  mostReadRank?: number;
  authorId: string;
  publishedAt: string;
  updatedAt?: string;
  scheduledFor?: string;
  readingTimeMinutes: number;
  heroImage: string;
  heroAlt: string;
  heroCaption: string;
  heroCredit: string;
  fallbackTheme?: 'maritime' | 'climate' | 'health' | 'finance' | 'sport' | 'science' | 'kenya';
  tags: string[];
  keyStats?: { label: string; value: string; context: string }[];
  blocks: ArticleBlock[];
  relatedIds: string[];
  comments: ArticleComment[];
  isDemonstration: boolean;
  editionNote: string;
}

export interface BreakingNewsConfig {
  active: boolean;
  label: string;
  headline: string;
  updatedAt: string;
  articleSlug: string;
  isDemonstration: boolean;
}

export interface LiveUpdateItem {
  id: string;
  timestamp: string;
  reporterName: string;
  reporterRole: string;
  headline: string;
  body: string;
  isKeyDevelopment: boolean;
  location: string;
}

export interface LiveEvent {
  id: string;
  slug: string;
  title: string;
  overview: string;
  category: CategorySlug;
  location: string;
  isActive: boolean;
  isDemonstration: boolean;
  startedAt: string;
  lastUpdatedAt: string;
  heroImage: string;
  keyDevelopments: string[];
  updates: LiveUpdateItem[];
  relatedArticleIds: string[];
}

export interface MultimediaItem {
  id: string;
  slug: string;
  mediaType: 'video' | 'audio';
  collection: string;
  format: 'News Report' | 'Documentary' | 'Interview' | 'Explainer' | 'Podcast' | 'Audio Briefing';
  title: string;
  description: string;
  durationSeconds: number;
  durationLabel: string;
  publishedAt: string;
  category: CategorySlug;
  hostOrProducer: string;
  thumbnail: string;
  fallbackTheme?: string;
  audioUrl: string;
  captions: { startSec: number; endSec: number; text: string }[];
  transcriptExcerpt: string;
  isDemonstration: boolean;
}

export interface WireItem {
  id: string;
  title: string;
  link: string;
  source: string;
  publishedAt: string;
  summary: string;
  region: string;
}

export interface UserPreferences {
  preferredCategories: CategorySlug[];
  followedTopics: string[];
  dailyBriefingEmail: boolean;
  breakingAlerts: boolean;
  africanDeskDigest: boolean;
}

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  location: string;
  bookmarks: string[];
  history: { articleId: string; visitedAt: string }[];
  preferences: UserPreferences;
  createdAt: string;
}
