import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import type {
  Article,
  Author,
  BreakingNewsConfig,
  CategoryMeta,
  CategorySlug,
  LiveEvent,
  MultimediaItem,
  PublicUser,
  UserPreferences,
  WireItem,
} from '../types/editorial';

export type ThemeMode = 'light' | 'dark' | 'system';

export type AppRoute =
  | { view: 'home' }
  | { view: 'category'; slug: CategorySlug }
  | { view: 'article'; slug: string }
  | { view: 'live'; slug?: string }
  | { view: 'multimedia' }
  | { view: 'search'; query?: string }
  | { view: 'account' }
  | { view: 'cms' }
  | { view: 'standards' };

interface AudioPlayerState {
  item: MultimediaItem | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  muted: boolean;
}

interface AppContextValue {
  route: AppRoute;
  navigate: (next: AppRoute) => void;
  themeMode: ThemeMode;
  resolvedTheme: 'light' | 'dark';
  setThemeMode: (mode: ThemeMode) => void;
  loading: boolean;
  error: string | null;
  articles: Article[];
  authors: Author[];
  categories: CategoryMeta[];
  breaking: BreakingNewsConfig | null;
  liveEvents: LiveEvent[];
  multimedia: MultimediaItem[];
  wireItems: WireItem[];
  wireStatus: 'live' | 'offline_fallback';
  adminClaimed: boolean;
  user: PublicUser | null;
  authToken: string | null;
  localBookmarks: string[];
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  toggleBookmark: (articleId: string) => Promise<void>;
  isBookmarked: (articleId: string) => boolean;
  recordArticleVisit: (articleId: string) => Promise<void>;
  loginUser: (token: string, user: PublicUser) => void;
  logoutUser: () => void;
  updateUserPreferences: (prefs: Partial<UserPreferences>) => Promise<void>;
  refreshEditorialData: () => Promise<void>;
  refreshLiveEvents: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
  audioState: AudioPlayerState;
  playAudioItem: (item: MultimediaItem) => void;
  togglePlayPause: () => void;
  seekAudio: (time: number) => void;
  setAudioRate: (rate: number) => void;
  toggleAudioMute: () => void;
  closeAudioPlayer: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function parseLocationToRoute(): AppRoute {
  const path = window.location.pathname.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(window.location.search);
  if (path === '/') return { view: 'home' };
  if (path.startsWith('/category/')) {
    return { view: 'category', slug: path.slice('/category/'.length) as CategorySlug };
  }
  if (path.startsWith('/article/')) {
    return { view: 'article', slug: decodeURIComponent(path.slice('/article/'.length)) };
  }
  if (path === '/live') return { view: 'live' };
  if (path.startsWith('/live/')) {
    return { view: 'live', slug: decodeURIComponent(path.slice('/live/'.length)) };
  }
  if (path === '/multimedia') return { view: 'multimedia' };
  if (path === '/search') return { view: 'search', query: params.get('q') || '' };
  if (path === '/account') return { view: 'account' };
  if (path === '/cms') return { view: 'cms' };
  if (path === '/standards') return { view: 'standards' };
  return { view: 'home' };
}

function routeToUrl(route: AppRoute): string {
  switch (route.view) {
    case 'home':
      return '/';
    case 'category':
      return `/category/${route.slug}`;
    case 'article':
      return `/article/${encodeURIComponent(route.slug)}`;
    case 'live':
      return route.slug ? `/live/${encodeURIComponent(route.slug)}` : '/live';
    case 'multimedia':
      return '/multimedia';
    case 'search':
      return route.query ? `/search?q=${encodeURIComponent(route.query)}` : '/search';
    case 'account':
      return '/account';
    case 'cms':
      return '/cms';
    case 'standards':
      return '/standards';
  }
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [route, setRoute] = useState<AppRoute>(() => parseLocationToRoute());
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem('meridian_theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    } catch {
      // ignore storage errors
    }
    return 'system';
  });
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<CategoryMeta[]>([]);
  const [breaking, setBreaking] = useState<BreakingNewsConfig | null>(null);
  const [liveEvents, setLiveEvents] = useState<LiveEvent[]>([]);
  const [multimedia, setMultimedia] = useState<MultimediaItem[]>([]);
  const [wireItems, setWireItems] = useState<WireItem[]>([]);
  const [wireStatus, setWireStatus] = useState<'live' | 'offline_fallback'>('offline_fallback');
  const [adminClaimed, setAdminClaimed] = useState(false);

  // Auth token kept strictly in React memory (never persisted in localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<PublicUser | null>(null);

  const [localBookmarks, setLocalBookmarks] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('meridian_local_bookmarks');
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem('meridian_recent_searches');
      return raw ? (JSON.parse(raw) as string[]) : ['Kenya energy', 'Nairobi transit', 'Geneva debt'];
    } catch {
      return ['Kenya energy', 'Nairobi transit'];
    }
  });

  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Shared HTMLAudioElement for persistent audio mini-player
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [audioState, setAudioState] = useState<AudioPlayerState>({
    item: null,
    isPlaying: false,
    currentTime: 0,
    duration: 0,
    playbackRate: 1,
    muted: false,
  });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    themeMode === 'system' ? (systemDark ? 'dark' : 'light') : themeMode;

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      localStorage.setItem('meridian_theme', mode);
    } catch {
      // ignore
    }
  }, []);

  const navigate = useCallback((next: AppRoute) => {
    const url = routeToUrl(next);
    window.history.pushState({}, '', url);
    setRoute(next);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseLocationToRoute());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const refreshEditorialData = useCallback(async () => {
    try {
      setError(null);
      const data = await api.getBootstrap();
      setArticles(data.articles);
      setAuthors(data.authors);
      setCategories(data.categories);
      setBreaking(data.breaking);
      setLiveEvents(data.liveEvents);
      setMultimedia(data.multimedia);
      setAdminClaimed(data.adminClaimed);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load editorial content');
    } finally {
      setLoading(false);
    }
  }, []);

  const refreshLiveEvents = useCallback(async () => {
    try {
      const res = await api.getLiveEvents();
      setLiveEvents(res.liveEvents);
    } catch {
      showToast('Unable to refresh live updates right now.');
    }
  }, [showToast]);

  useEffect(() => {
    refreshEditorialData();
    api
      .getExternalWire()
      .then((res) => {
        setWireItems(res.items);
        setWireStatus(res.status);
      })
      .catch(() => setWireStatus('offline_fallback'));
  }, [refreshEditorialData]);

  // Dynamic SEO title & meta updates per route
  useEffect(() => {
    let title = 'Meridian – Independent Global & East African Journalism';
    let desc =
      'Read independent international reporting, Kenyan and African affairs, investigative journalism, and data explainers on Meridian.';
    if (route.view === 'category') {
      const cat = categories.find((c) => c.slug === route.slug);
      if (cat) {
        title = `${cat.name} News & Analysis – Meridian`;
        desc = cat.description;
      }
    } else if (route.view === 'article') {
      const art = articles.find((a) => a.slug === route.slug);
      if (art) {
        title = `${art.title} – Meridian`;
        desc = art.summary;
      }
    } else if (route.view === 'live') {
      title = 'Live Coverage & Developing Dispatches – Meridian';
      desc = 'Follow chronological developing dispatches and live reporting across East Africa and global institutions.';
    } else if (route.view === 'multimedia') {
      title = 'Video Reports, Podcasts & Audio Briefings – Meridian';
      desc = 'Watch visual documentaries and listen to daily briefings from Meridian correspondents.';
    } else if (route.view === 'search') {
      title = 'Search Archive & Topics – Meridian';
    } else if (route.view === 'account') {
      title = 'Reader Account & Saved Stories – Meridian';
    } else if (route.view === 'cms') {
      title = 'Editorial Content Management Desk – Meridian';
    }
    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', desc);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', desc);
  }, [route, articles, categories]);

  // Audio player wiring
  useEffect(() => {
    const audio = new Audio();
    audioRef.current = audio;

    const onTime = () =>
      setAudioState((prev) => ({
        ...prev,
        currentTime: audio.currentTime,
        duration: Number.isFinite(audio.duration) ? audio.duration : prev.duration,
      }));
    const onEnded = () => setAudioState((prev) => ({ ...prev, isPlaying: false }));
    const onPause = () => setAudioState((prev) => ({ ...prev, isPlaying: false }));
    const onPlay = () => setAudioState((prev) => ({ ...prev, isPlaying: true }));

    audio.addEventListener('timeupdate', onTime);
    audio.addEventListener('ended', onEnded);
    audio.addEventListener('pause', onPause);
    audio.addEventListener('play', onPlay);

    return () => {
      audio.pause();
      audio.removeEventListener('timeupdate', onTime);
      audio.removeEventListener('ended', onEnded);
      audio.removeEventListener('pause', onPause);
      audio.removeEventListener('play', onPlay);
    };
  }, []);

  const playAudioItem = useCallback(
    (item: MultimediaItem) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (audioState.item?.id !== item.id) {
        audio.src = item.audioUrl;
        audio.playbackRate = audioState.playbackRate;
        audio.muted = audioState.muted;
      }
      setAudioState((prev) => ({
        ...prev,
        item,
        duration: item.durationSeconds,
      }));
      audio.play().catch(() => showToast('Press play in the audio bar to start playback.'));
    },
    [audioState.item?.id, audioState.muted, audioState.playbackRate, showToast]
  );

  const togglePlayPause = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audioState.item) return;
    if (audio.paused) {
      audio.play().catch(() => {});
    } else {
      audio.pause();
    }
  }, [audioState.item]);

  const seekAudio = useCallback((time: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.currentTime = time;
    setAudioState((prev) => ({ ...prev, currentTime: time }));
  }, []);

  const setAudioRate = useCallback((rate: number) => {
    const audio = audioRef.current;
    if (audio) audio.playbackRate = rate;
    setAudioState((prev) => ({ ...prev, playbackRate: rate }));
  }, []);

  const toggleAudioMute = useCallback(() => {
    const audio = audioRef.current;
    setAudioState((prev) => {
      const next = !prev.muted;
      if (audio) audio.muted = next;
      return { ...prev, muted: next };
    });
  }, []);

  const closeAudioPlayer = useCallback(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    setAudioState((prev) => ({ ...prev, item: null, isPlaying: false, currentTime: 0 }));
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) => {
      const next = [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
      try {
        localStorage.setItem('meridian_recent_searches', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const isBookmarked = useCallback(
    (articleId: string) => {
      if (user) return user.bookmarks.includes(articleId);
      return localBookmarks.includes(articleId);
    },
    [localBookmarks, user]
  );

  const toggleBookmark = useCallback(
    async (articleId: string) => {
      if (user && authToken) {
        try {
          const res = await api.toggleBookmark(authToken, articleId);
          setUser((prev) => (prev ? { ...prev, bookmarks: res.bookmarks } : null));
          showToast(res.bookmarks.includes(articleId) ? 'Saved to your reading list' : 'Removed from saved stories');
        } catch {
          showToast('Could not update saved story.');
        }
        return;
      }
      setLocalBookmarks((prev) => {
        const exists = prev.includes(articleId);
        const next = exists ? prev.filter((id) => id !== articleId) : [articleId, ...prev];
        try {
          localStorage.setItem('meridian_local_bookmarks', JSON.stringify(next));
        } catch {
          // ignore
        }
        showToast(exists ? 'Removed from saved stories' : 'Saved locally (sign in to sync across sessions)');
        return next;
      });
    },
    [authToken, showToast, user]
  );

  const recordArticleVisit = useCallback(
    async (articleId: string) => {
      if (!user || !authToken) return;
      try {
        const res = await api.recordHistory(authToken, articleId);
        setUser((prev) => (prev ? { ...prev, history: res.history } : null));
      } catch {
        // non-blocking
      }
    },
    [authToken, user]
  );

  const loginUser = useCallback((token: string, nextUser: PublicUser) => {
    setAuthToken(token);
    setUser(nextUser);
    setAdminClaimed(true);
  }, []);

  const logoutUser = useCallback(() => {
    setAuthToken(null);
    setUser(null);
    showToast('Signed out of Meridian.');
  }, [showToast]);

  const updateUserPreferences = useCallback(
    async (prefs: Partial<UserPreferences>) => {
      if (!authToken || !user) return;
      const res = await api.updatePreferences(authToken, prefs);
      setUser(res.user);
      showToast('Preferences saved.');
    },
    [authToken, showToast, user]
  );

  return (
    <AppContext.Provider
      value={{
        route,
        navigate,
        themeMode,
        resolvedTheme,
        setThemeMode,
        loading,
        error,
        articles,
        authors,
        categories,
        breaking,
        liveEvents,
        multimedia,
        wireItems,
        wireStatus,
        adminClaimed,
        user,
        authToken,
        localBookmarks,
        recentSearches,
        addRecentSearch,
        toggleBookmark,
        isBookmarked,
        recordArticleVisit,
        loginUser,
        logoutUser,
        updateUserPreferences,
        refreshEditorialData,
        refreshLiveEvents,
        toast,
        showToast,
        audioState,
        playAudioItem,
        togglePlayPause,
        seekAudio,
        setAudioRate,
        toggleAudioMute,
        closeAudioPlayer,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
