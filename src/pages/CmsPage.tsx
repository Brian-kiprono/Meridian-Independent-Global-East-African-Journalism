import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import type {
  Article,
  ArticleFormat,
  ArticleStatus,
  Author,
  CategorySlug,
  LiveEvent,
  PublicUser,
  UserRole,
} from '../types/editorial';
import { formatEditorialDate } from '../utils/formatters';

export function CmsPage() {
  const { user, authToken, categories, navigate, refreshEditorialData, showToast } = useApp();

  const [tab, setTab] = useState<'articles' | 'breaking' | 'live' | 'authors' | 'roles'>('articles');
  const [cmsArticles, setCmsArticles] = useState<Article[]>([]);
  const [cmsAuthors, setCmsAuthors] = useState<Author[]>([]);
  const [cmsLiveEvents, setCmsLiveEvents] = useState<LiveEvent[]>([]);
  const [cmsUsers, setCmsUsers] = useState<PublicUser[]>([]);
  const [loadingCms, setLoadingCms] = useState(true);

  // Article editor form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [subheadline, setSubheadline] = useState('');
  const [summary, setSummary] = useState('');
  const [bodyText, setBodyText] = useState('');
  const [category, setCategory] = useState<CategorySlug>('kenya');
  const [subcategory, setSubcategory] = useState('Infrastructure');
  const [format, setFormat] = useState<ArticleFormat>('report');
  const [status, setStatus] = useState<ArticleStatus>('published');
  const [featuredRank, setFeaturedRank] = useState<Article['featuredRank']>('standard');
  const [scheduledFor, setScheduledFor] = useState('');
  const [heroImage, setHeroImage] = useState('');
  const [editorsPick, setEditorsPick] = useState(false);

  // Breaking news state
  const [breakingActive, setBreakingActive] = useState(true);
  const [breakingLabel, setBreakingLabel] = useState('Demonstration Desk');
  const [breakingHeadline, setBreakingHeadline] = useState('');
  const [breakingSlug, setBreakingSlug] = useState('');

  // Live update state
  const [liveEventId, setLiveEventId] = useState('');
  const [liveHeadline, setLiveHeadline] = useState('');
  const [liveBody, setLiveBody] = useState('');
  const [liveLocation, setLiveLocation] = useState('Nairobi');
  const [liveKeyDev, setLiveKeyDev] = useState(false);

  // Author creation state
  const [authorName, setAuthorName] = useState('');
  const [authorRole, setAuthorRole] = useState('Correspondent');
  const [authorDesk, setAuthorDesk] = useState('East Africa Desk');
  const [authorLocation, setAuthorLocation] = useState('Nairobi');
  const [authorBio, setAuthorBio] = useState('');

  const isStaff =
    user && (user.role === 'admin' || user.role === 'editor' || user.role === 'journalist' || user.role === 'contributor');

  const loadOverview = async () => {
    if (!authToken || !isStaff) {
      setLoadingCms(false);
      return;
    }
    setLoadingCms(true);
    try {
      const data = await api.cmsGetOverview(authToken);
      setCmsArticles(data.articles);
      setCmsAuthors(data.authors);
      setCmsLiveEvents(data.liveEvents);
      setCmsUsers(data.users);
      setBreakingActive(data.breaking.active);
      setBreakingLabel(data.breaking.label);
      setBreakingHeadline(data.breaking.headline);
      setBreakingSlug(data.breaking.articleSlug);
      if (!liveEventId && data.liveEvents[0]) setLiveEventId(data.liveEvents[0].id);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to load CMS');
    } finally {
      setLoadingCms(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [authToken, isStaff]);

  if (!isStaff) {
    return (
      <div className="mx-auto max-w-[760px] px-4 py-16 text-center">
        <h1 className="font-serif-editorial text-3xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
          Editorial Staff Access Required
        </h1>
        <p className="mt-2 text-sm text-[#4A5260] dark:text-[#A6B0BF]">
          Administrative and newsroom publishing tools are restricted to authenticated editorial staff.
        </p>
        <button
          type="button"
          onClick={() => navigate({ view: 'account' })}
          className="mt-6 px-5 py-2.5 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
        >
          Go to Sign In
        </button>
      </div>
    );
  }

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSubheadline('');
    setSummary('');
    setBodyText('');
    setCategory('kenya');
    setSubcategory('Infrastructure');
    setFormat('report');
    setStatus('published');
    setFeaturedRank('standard');
    setScheduledFor('');
    setHeroImage('');
    setEditorsPick(false);
  };

  const startEdit = (art: Article) => {
    setEditingId(art.id);
    setTitle(art.title);
    setSubheadline(art.subheadline);
    setSummary(art.summary);
    setBodyText(
      art.blocks
        .filter((b) => b.type === 'paragraph')
        .map((b) => (b as { text: string }).text)
        .join('\n\n')
    );
    setCategory(art.category);
    setSubcategory(art.subcategory);
    setFormat(art.format);
    setStatus(art.status);
    setFeaturedRank(art.featuredRank);
    setScheduledFor(art.scheduledFor || '');
    setHeroImage(art.heroImage);
    setEditorsPick(art.editorsPick);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_200_000) {
      showToast('Please select an image under 1.2 MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setHeroImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleArticleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    const paragraphs = bodyText
      .split(/\n{2,}/)
      .map((p) => p.trim())
      .filter(Boolean)
      .map((text) => ({ type: 'paragraph' as const, text }));

    const payload: Partial<Article> = {
      title,
      subheadline,
      summary,
      category,
      subcategory,
      format,
      status,
      featuredRank,
      editorsPick,
      scheduledFor: status === 'scheduled' ? scheduledFor : undefined,
      heroImage,
      blocks: paragraphs.length > 0 ? paragraphs : [{ type: 'paragraph', text: summary }],
    };

    try {
      if (editingId) {
        await api.cmsUpdateArticle(authToken, editingId, payload);
        showToast('Article updated.');
      } else {
        await api.cmsCreateArticle(authToken, payload);
        showToast('Article created.');
      }
      resetForm();
      await Promise.all([loadOverview(), refreshEditorialData()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to save article');
    }
  };

  const handleDeleteArticle = async (id: string) => {
    if (!authToken) return;
    try {
      await api.cmsDeleteArticle(authToken, id);
      showToast('Article deleted.');
      await Promise.all([loadOverview(), refreshEditorialData()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Delete failed');
    }
  };

  const handleBreakingSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    try {
      await api.cmsUpdateBreaking(authToken, {
        active: breakingActive,
        label: breakingLabel,
        headline: breakingHeadline,
        articleSlug: breakingSlug,
      });
      showToast('Breaking strip updated.');
      await refreshEditorialData();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Update failed');
    }
  };

  const handlePostLiveUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken || !liveEventId) return;
    try {
      await api.cmsAddLiveUpdate(authToken, liveEventId, {
        headline: liveHeadline,
        body: liveBody,
        location: liveLocation,
        isKeyDevelopment: liveKeyDev,
      });
      setLiveHeadline('');
      setLiveBody('');
      showToast('Live dispatch published.');
      await Promise.all([loadOverview(), refreshEditorialData()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to post live update');
    }
  };

  const handleCreateAuthor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!authToken) return;
    try {
      await api.cmsCreateAuthor(authToken, {
        name: authorName,
        role: authorRole,
        desk: authorDesk,
        location: authorLocation,
        bio: authorBio,
      });
      setAuthorName('');
      setAuthorBio('');
      showToast('Author profile added.');
      await Promise.all([loadOverview(), refreshEditorialData()]);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to add author');
    }
  };

  const handleRoleChange = async (userId: string, role: UserRole) => {
    if (!authToken) return;
    try {
      await api.cmsUpdateUserRole(authToken, userId, role);
      showToast('User role updated.');
      await loadOverview();
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Role update failed');
    }
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="border-b border-[#DCD7CC] dark:border-[#2C3647] pb-6">
        <div className="flex flex-wrap items-baseline justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
              Meridian Newsroom · Role: {user.role.toUpperCase()}
            </span>
            <h1 className="mt-1 font-serif-editorial text-3xl sm:text-4xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
              Editorial Content Management Desk
            </h1>
          </div>
          <span className="font-mono-tabular text-xs text-[#4A5260] dark:text-[#A6B0BF]">
            File-backed local editorial store
          </span>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {(
            [
              { id: 'articles', label: 'Articles & Drafts' },
              { id: 'breaking', label: 'Breaking Strip' },
              { id: 'live', label: 'Live Coverage' },
              { id: 'authors', label: 'Authors' },
              ...(user.role === 'admin' ? [{ id: 'roles', label: 'Staff Roles' }] : []),
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`px-3.5 py-1.5 text-xs font-semibold border cursor-pointer ${
                tab === t.id
                  ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                  : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      {loadingCms ? (
        <p className="py-10 text-sm text-[#4A5260] dark:text-[#A6B0BF]">Loading newsroom records...</p>
      ) : (
        <div className="mt-8">
          {tab === 'articles' && (
            <div className="grid gap-10 lg:grid-cols-12">
              {/* Composer */}
              <form
                onSubmit={handleArticleSubmit}
                className="lg:col-span-5 space-y-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5"
              >
                <div className="flex items-center justify-between border-b border-[#E9E6DF] dark:border-[#212936] pb-3">
                  <h2 className="font-serif-editorial text-xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                    {editingId ? 'Edit Story' : 'Compose New Story'}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="text-xs font-semibold text-[#D65031] cursor-pointer"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Headline</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Subheadline / Deck</label>
                  <input
                    value={subheadline}
                    onChange={(e) => setSubheadline(e.target.value)}
                    className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Summary</label>
                  <textarea
                    required
                    rows={2}
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] p-2.5 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1">Body Paragraphs (separate with blank line)</label>
                  <textarea
                    rows={5}
                    value={bodyText}
                    onChange={(e) => setBodyText(e.target.value)}
                    className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] p-2.5 text-sm"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as CategorySlug)}
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-2.5 py-2 text-xs"
                    >
                      {categories.map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Subcategory</label>
                    <input
                      value={subcategory}
                      onChange={(e) => setSubcategory(e.target.value)}
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-2.5 py-2 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold mb-1">Format</label>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value as ArticleFormat)}
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-2 py-2 text-xs"
                    >
                      <option value="report">Report</option>
                      <option value="investigation">Investigation</option>
                      <option value="explainer">Explainer</option>
                      <option value="opinion">Opinion</option>
                      <option value="analysis">Analysis</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Status</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ArticleStatus)}
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-2 py-2 text-xs"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="scheduled">Scheduled</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">Placement</label>
                    <select
                      value={featuredRank}
                      onChange={(e) => setFeaturedRank(e.target.value as Article['featuredRank'])}
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-2 py-2 text-xs"
                    >
                      <option value="standard">Standard</option>
                      <option value="developing">Developing</option>
                      <option value="secondary">Secondary</option>
                      <option value="lead">Lead Story</option>
                    </select>
                  </div>
                </div>

                {status === 'scheduled' && (
                  <div>
                    <label className="block text-xs font-semibold mb-1">Schedule Release (ISO / Local)</label>
                    <input
                      type="datetime-local"
                      value={scheduledFor}
                      onChange={(e) => setScheduledFor(e.target.value)}
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-xs"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1">Upload Hero Image (Optional)</label>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleImageUpload}
                    className="block w-full text-xs text-[#4A5260] dark:text-[#A6B0BF]"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editorsPick}
                    onChange={(e) => setEditorsPick(e.target.checked)}
                    className="accent-[#D65031]"
                  />
                  <span>Mark as Editor’s Pick</span>
                </label>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 bg-[#171D27] dark:bg-[#F2EFE9] py-2.5 text-xs font-semibold text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>{editingId ? 'Save Changes' : 'Save Story'}</span>
                </button>
              </form>

              {/* Existing Articles Table */}
              <div className="lg:col-span-7 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5">
                <h2 className="mb-4 font-serif-editorial text-xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                  All Stories &amp; Drafts ({cmsArticles.length})
                </h2>
                <div className="divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                  {cmsArticles.map((art) => (
                    <div key={art.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#4A5260] dark:text-[#A6B0BF]">
                          <span className="uppercase font-semibold text-[#D65031]">{art.status}</span>
                          <span>·</span>
                          <span>{art.category}</span>
                          <span>·</span>
                          <span>{art.featuredRank}</span>
                          <span>·</span>
                          <span>{formatEditorialDate(art.publishedAt)}</span>
                        </div>
                        <div className="mt-0.5 truncate font-serif-editorial text-base font-semibold text-[#171D27] dark:text-[#F2EFE9]">
                          {art.title}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEdit(art)}
                          className="border border-[#DCD7CC] dark:border-[#2C3647] px-2.5 py-1 text-xs font-semibold hover:border-[#D65031] cursor-pointer"
                        >
                          Edit
                        </button>
                        {(user.role === 'admin' || user.role === 'editor') && (
                          <button
                            type="button"
                            onClick={() => handleDeleteArticle(art.id)}
                            aria-label="Delete article"
                            className="p-1.5 text-[#D65031] hover:opacity-75 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {tab === 'breaking' && (
            <form
              onSubmit={handleBreakingSave}
              className="max-w-xl space-y-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6"
            >
              <h2 className="font-serif-editorial text-xl font-bold">Manage Breaking / Developing Strip</h2>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={breakingActive}
                  onChange={(e) => setBreakingActive(e.target.checked)}
                  className="accent-[#D65031]"
                />
                <span>Display strip on front page</span>
              </label>
              <div>
                <label className="block text-xs font-semibold mb-1">Label</label>
                <input
                  value={breakingLabel}
                  onChange={(e) => setBreakingLabel(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Headline</label>
                <input
                  value={breakingHeadline}
                  onChange={(e) => setBreakingHeadline(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Target Article Slug</label>
                <select
                  value={breakingSlug}
                  onChange={(e) => setBreakingSlug(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                >
                  {cmsArticles.map((a) => (
                    <option key={a.id} value={a.slug}>
                      {a.title}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
              >
                Update Strip
              </button>
            </form>
          )}

          {tab === 'live' && (
            <form
              onSubmit={handlePostLiveUpdate}
              className="max-w-xl space-y-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6"
            >
              <h2 className="font-serif-editorial text-xl font-bold">Publish Live Desk Dispatch</h2>
              <div>
                <label className="block text-xs font-semibold mb-1">Live Event</label>
                <select
                  value={liveEventId}
                  onChange={(e) => setLiveEventId(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                >
                  {cmsLiveEvents.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Dispatch Headline</label>
                <input
                  required
                  value={liveHeadline}
                  onChange={(e) => setLiveHeadline(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Dispatch Body</label>
                <textarea
                  required
                  rows={4}
                  value={liveBody}
                  onChange={(e) => setLiveBody(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] p-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Location</label>
                <input
                  value={liveLocation}
                  onChange={(e) => setLiveLocation(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={liveKeyDev}
                  onChange={(e) => setLiveKeyDev(e.target.checked)}
                  className="accent-[#D65031]"
                />
                <span>Pin as Key Development</span>
              </label>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold bg-[#D65031] text-white cursor-pointer"
              >
                Publish Live Update
              </button>
            </form>
          )}

          {tab === 'authors' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleCreateAuthor}
                className="lg:col-span-5 space-y-4 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5"
              >
                <h2 className="font-serif-editorial text-xl font-bold">Add Correspondent</h2>
                <input
                  required
                  placeholder="Full name"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
                <input
                  required
                  placeholder="Role (e.g. Senior Politics Reporter)"
                  value={authorRole}
                  onChange={(e) => setAuthorRole(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Desk"
                  value={authorDesk}
                  onChange={(e) => setAuthorDesk(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
                <input
                  placeholder="Location"
                  value={authorLocation}
                  onChange={(e) => setAuthorLocation(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm"
                />
                <textarea
                  rows={3}
                  placeholder="Short editorial biography"
                  value={authorBio}
                  onChange={(e) => setAuthorBio(e.target.value)}
                  className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] p-2.5 text-sm"
                />
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
                >
                  Save Author
                </button>
              </form>

              <div className="lg:col-span-7 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                {cmsAuthors.map((au) => (
                  <div key={au.id} className="py-3">
                    <div className="font-semibold text-sm text-[#171D27] dark:text-[#F2EFE9]">
                      {au.name} · <span className="font-normal text-[#4A5260] dark:text-[#A6B0BF]">{au.role} ({au.location})</span>
                    </div>
                    <p className="mt-1 text-xs text-[#4A5260] dark:text-[#A6B0BF]">{au.bio}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'roles' && user.role === 'admin' && (
            <div className="max-w-2xl border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-5 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
              <h2 className="pb-3 font-serif-editorial text-xl font-bold">Registered Accounts &amp; Roles</h2>
              {cmsUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div>
                    <div className="font-semibold">{u.name}</div>
                    <div className="text-xs text-[#4A5260] dark:text-[#A6B0BF]">{u.email}</div>
                  </div>
                  <select
                    value={u.role}
                    onChange={(e) => handleRoleChange(u.id, e.target.value as UserRole)}
                    className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-2.5 py-1.5 text-xs"
                  >
                    <option value="reader">Reader</option>
                    <option value="contributor">Contributor</option>
                    <option value="journalist">Journalist</option>
                    <option value="editor">Editor</option>
                    <option value="admin">Administrator</option>
                  </select>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
