import type {
  Article,
  Author,
  BreakingNewsConfig,
  CategoryMeta,
  LiveEvent,
  MultimediaItem,
  PublicUser,
  UserPreferences,
  UserRole,
  WireItem,
} from '../types/editorial';

export interface BootstrapPayload {
  articles: Article[];
  authors: Author[];
  categories: CategoryMeta[];
  breaking: BreakingNewsConfig;
  liveEvents: LiveEvent[];
  multimedia: MultimediaItem[];
  adminClaimed: boolean;
}

async function requestJson<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const api = {
  getBootstrap: () => requestJson<BootstrapPayload>('/api/bootstrap'),

  getLiveEvents: () =>
    requestJson<{ liveEvents: LiveEvent[]; serverTime: string }>('/api/live-events'),

  getExternalWire: () =>
    requestJson<{ items: WireItem[]; status: 'live' | 'offline_fallback' }>('/api/wire'),

  getAuthStatus: (token: string | null) =>
    requestJson<{ user: PublicUser | null; adminClaimed: boolean }>('/api/auth/status', {}, token),

  claimAdmin: (payload: { name: string; email: string; password: string }) =>
    requestJson<{ token: string; user: PublicUser; adminClaimed: boolean }>(
      '/api/auth/claim-admin',
      { method: 'POST', body: JSON.stringify(payload) }
    ),

  signup: (payload: { name: string; email: string; password: string; location: string }) =>
    requestJson<{ token: string; user: PublicUser }>('/api/auth/signup', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    requestJson<{ token: string; user: PublicUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updatePreferences: (token: string, preferences: Partial<UserPreferences>) =>
    requestJson<{ user: PublicUser }>(
      '/api/user/preferences',
      { method: 'PUT', body: JSON.stringify(preferences) },
      token
    ),

  toggleBookmark: (token: string, articleId: string) =>
    requestJson<{ bookmarks: string[] }>(
      '/api/user/bookmarks',
      { method: 'POST', body: JSON.stringify({ articleId }) },
      token
    ),

  recordHistory: (token: string, articleId: string) =>
    requestJson<{ history: { articleId: string; visitedAt: string }[] }>(
      '/api/user/history',
      { method: 'POST', body: JSON.stringify({ articleId }) },
      token
    ),

  postComment: (token: string, articleId: string, body: string) =>
    requestJson<{ comment: Article['comments'][number] }>(
      `/api/articles/${encodeURIComponent(articleId)}/comments`,
      { method: 'POST', body: JSON.stringify({ body }) },
      token
    ),

  cmsGetOverview: (token: string) =>
    requestJson<BootstrapPayload & { users: PublicUser[] }>('/api/cms/overview', {}, token),

  cmsCreateArticle: (token: string, article: Partial<Article>) =>
    requestJson<{ article: Article }>(
      '/api/cms/articles',
      { method: 'POST', body: JSON.stringify(article) },
      token
    ),

  cmsUpdateArticle: (token: string, id: string, patch: Partial<Article>) =>
    requestJson<{ article: Article }>(
      `/api/cms/articles/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(patch) },
      token
    ),

  cmsDeleteArticle: (token: string, id: string) =>
    requestJson<{ ok: boolean }>(
      `/api/cms/articles/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  cmsUpdateBreaking: (token: string, payload: Partial<BreakingNewsConfig>) =>
    requestJson<{ breaking: BreakingNewsConfig }>(
      '/api/cms/breaking',
      { method: 'PUT', body: JSON.stringify(payload) },
      token
    ),

  cmsAddLiveUpdate: (
    token: string,
    eventId: string,
    payload: { headline: string; body: string; location: string; isKeyDevelopment: boolean }
  ) =>
    requestJson<{ liveEvent: LiveEvent }>(
      `/api/cms/live-events/${encodeURIComponent(eventId)}/updates`,
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  cmsCreateAuthor: (token: string, payload: Partial<Author>) =>
    requestJson<{ author: Author }>(
      '/api/cms/authors',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  cmsUpdateUserRole: (token: string, userId: string, role: UserRole) =>
    requestJson<{ user: PublicUser }>(
      `/api/cms/users/${encodeURIComponent(userId)}/role`,
      { method: 'PATCH', body: JSON.stringify({ role }) },
      token
    ),
};
