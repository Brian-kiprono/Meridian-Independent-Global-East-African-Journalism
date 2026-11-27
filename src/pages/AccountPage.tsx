import React, { useState } from 'react';
import { LogOut, ShieldCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { ArticleCard } from '../components/ArticleCard';
import type { CategorySlug } from '../types/editorial';
import { formatRelativeOrDate } from '../utils/formatters';

export function AccountPage() {
  const {
    user,
    articles,
    categories,
    localBookmarks,
    adminClaimed,
    loginUser,
    logoutUser,
    updateUserPreferences,
    navigate,
    showToast,
  } = useApp();

  const [mode, setMode] = useState<'login' | 'signup' | 'claim'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [location, setLocation] = useState('Nairobi');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [topicInput, setTopicInput] = useState('');

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitting(true);
    try {
      if (mode === 'claim') {
        const res = await api.claimAdmin({ name, email, password });
        loginUser(res.token, res.user);
        showToast('Administrator desk claimed and signed in.');
      } else if (mode === 'signup') {
        const res = await api.signup({ name, email, password, location });
        loginUser(res.token, res.user);
        showToast('Welcome to Meridian.');
      } else {
        const res = await api.login({ email, password });
        loginUser(res.token, res.user);
        showToast(`Signed in as ${res.user.name}`);
      }
      setPassword('');
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const savedIds = user ? user.bookmarks : localBookmarks;
  const savedArticles = articles.filter((a) => savedIds.includes(a.id));

  const isStaff =
    user && (user.role === 'admin' || user.role === 'editor' || user.role === 'journalist' || user.role === 'contributor');

  const togglePreferredCategory = (slug: CategorySlug) => {
    if (!user) return;
    const current = user.preferences.preferredCategories;
    const next = current.includes(slug)
      ? current.filter((c) => c !== slug)
      : [...current, slug];
    updateUserPreferences({ preferredCategories: next });
  };

  const addTopic = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !topicInput.trim()) return;
    const clean = topicInput.trim();
    if (!user.preferences.followedTopics.includes(clean)) {
      updateUserPreferences({
        followedTopics: [...user.preferences.followedTopics, clean],
      });
    }
    setTopicInput('');
  };

  const removeTopic = (topic: string) => {
    if (!user) return;
    updateUserPreferences({
      followedTopics: user.preferences.followedTopics.filter((t) => t !== topic),
    });
  };

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="border-b border-[#DCD7CC] dark:border-[#2C3647] pb-6">
        <span className="text-xs font-semibold uppercase tracking-widest text-[#365B7D] dark:text-[#6B9BC3]">
          Reader Account &amp; Personalization
        </span>
        <h1 className="mt-2 font-serif-editorial text-4xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
          {user ? `Welcome, ${user.name}` : 'Sign In or Create Your Meridian Desk'}
        </h1>
      </header>

      <div className="mt-8 grid gap-10 lg:grid-cols-12">
        {/* Left Column: Auth or Profile Summary */}
        <div className="lg:col-span-5">
          {!user ? (
            <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6">
              <div className="flex flex-wrap gap-2 border-b border-[#E9E6DF] dark:border-[#212936] pb-4">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setFormError(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                    mode === 'login'
                      ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                      : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setFormError(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                    mode === 'signup'
                      ? 'border-[#171D27] dark:border-[#F2EFE9] bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F]'
                      : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF]'
                  }`}
                >
                  Sign Up
                </button>
                {!adminClaimed && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('claim');
                      setFormError(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold border cursor-pointer ${
                      mode === 'claim'
                        ? 'border-[#D65031] bg-[#D65031] text-white'
                        : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#D65031] dark:text-[#E56848]'
                    }`}
                  >
                    Claim Editorial Admin
                  </button>
                )}
              </div>

              <form onSubmit={handleAuthSubmit} className="mt-5 space-y-4">
                {mode === 'claim' && (
                  <p className="text-xs leading-relaxed text-[#4A5260] dark:text-[#A6B0BF]">
                    First-run newsroom setup: claim the primary Administrator account to unlock the
                    Meridian Editorial CMS. This setup locks automatically once claimed.
                  </p>
                )}

                {(mode === 'signup' || mode === 'claim') && (
                  <div>
                    <label className="block text-xs font-semibold text-[#171D27] dark:text-[#F2EFE9] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Amina Wanjiku"
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm text-[#171D27] dark:text-[#F2EFE9]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#171D27] dark:text-[#F2EFE9] mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="reader@example.com"
                    className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm text-[#171D27] dark:text-[#F2EFE9]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171D27] dark:text-[#F2EFE9] mb-1">
                    Password (minimum 8 characters)
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm text-[#171D27] dark:text-[#F2EFE9]"
                  />
                </div>

                {mode === 'signup' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#171D27] dark:text-[#F2EFE9] mb-1">
                      City / Region
                    </label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Nairobi"
                      className="w-full border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-2 text-sm text-[#171D27] dark:text-[#F2EFE9]"
                    />
                  </div>
                )}

                {formError && (
                  <p role="alert" className="text-xs font-semibold text-[#D65031] dark:text-[#E56848]">
                    {formError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] disabled:opacity-50 cursor-pointer"
                >
                  {submitting
                    ? 'Verifying...'
                    : mode === 'claim'
                      ? 'Claim Administrator Account'
                      : mode === 'signup'
                        ? 'Create Reader Account'
                        : 'Sign In'}
                </button>
              </form>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono-tabular uppercase text-[#365B7D] dark:text-[#6B9BC3]">
                      Role: {user.role}
                    </div>
                    <h2 className="mt-1 font-serif-editorial text-2xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                      {user.name}
                    </h2>
                    <p className="text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                      {user.email} · {user.location}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={logoutUser}
                    className="inline-flex items-center gap-1.5 border border-[#DCD7CC] dark:border-[#2C3647] px-3 py-1.5 text-xs font-semibold text-[#171D27] dark:text-[#F2EFE9] cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Sign Out</span>
                  </button>
                </div>

                {isStaff && (
                  <div className="mt-5 border-t border-[#E9E6DF] dark:border-[#212936] pt-4">
                    <button
                      type="button"
                      onClick={() => navigate({ view: 'cms' })}
                      className="inline-flex items-center gap-2 bg-[#365B7D] px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                    >
                      <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                      <span>Open Editorial CMS Workspace</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Preferred Categories */}
              <div className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                  Preferred Homepage Sections
                </h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  {categories.map((cat) => {
                    const active = user.preferences.preferredCategories.includes(cat.slug);
                    return (
                      <button
                        key={cat.slug}
                        type="button"
                        onClick={() => togglePreferredCategory(cat.slug)}
                        className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'border-[#D65031] bg-[#D65031] text-white'
                            : 'border-[#DCD7CC] dark:border-[#2C3647] text-[#4A5260] dark:text-[#A6B0BF]'
                        }`}
                      >
                        {cat.name}
                      </button>
                    );
                  })}
                </div>

                {/* Followed Topics */}
                <h3 className="mt-6 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                  Followed Topics
                </h3>
                <form onSubmit={addTopic} className="mt-2 flex gap-2">
                  <input
                    type="text"
                    value={topicInput}
                    onChange={(e) => setTopicInput(e.target.value)}
                    placeholder="Add topic (e.g. Geothermal, AfCFTA)"
                    className="flex-1 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#F7F5F0] dark:bg-[#11161F] px-3 py-1.5 text-xs text-[#171D27] dark:text-[#F2EFE9]"
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
                  >
                    Follow
                  </button>
                </form>
                <div className="mt-3 flex flex-wrap gap-2">
                  {user.preferences.followedTopics.map((topic) => (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => removeTopic(topic)}
                      className="border border-[#DCD7CC] dark:border-[#2C3647] px-2.5 py-1 text-xs text-[#171D27] dark:text-[#F2EFE9] cursor-pointer"
                      title="Click to unfollow"
                    >
                      {topic} ×
                    </button>
                  ))}
                </div>

                {/* Notification Preferences */}
                <h3 className="mt-6 font-sans text-xs font-semibold uppercase tracking-widest text-[#4A5260] dark:text-[#A6B0BF]">
                  Newsletter &amp; Alert Preferences
                </h3>
                <div className="mt-3 space-y-2.5 text-sm text-[#171D27] dark:text-[#F2EFE9]">
                  {[
                    { key: 'dailyBriefingEmail', label: 'Morning Nairobi & Global Briefing' },
                    { key: 'breakingAlerts', label: 'Major Developing Story Alerts' },
                    { key: 'africanDeskDigest', label: 'Weekly Pan-African Investigations Digest' },
                  ].map((item) => (
                    <label key={item.key} className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={
                          user.preferences[item.key as keyof typeof user.preferences] as boolean
                        }
                        onChange={(e) =>
                          updateUserPreferences({ [item.key]: e.target.checked })
                        }
                        className="accent-[#D65031]"
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Saved Articles & Reading History */}
        <div className="lg:col-span-7 space-y-8">
          <section className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6">
            <h2 className="font-serif-editorial text-2xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
              Saved Stories ({savedArticles.length})
            </h2>
            {savedArticles.length > 0 ? (
              <div className="mt-3 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                {savedArticles.map((art) => (
                  <ArticleCard key={art.id} article={art} variant="horizontal" />
                ))}
              </div>
            ) : (
              <p className="mt-3 text-sm text-[#4A5260] dark:text-[#A6B0BF]">
                Bookmark any report while reading to save it to your reading desk.
              </p>
            )}
          </section>

          {user && (
            <section className="border border-[#DCD7CC] dark:border-[#2C3647] bg-[#FFFFFF] dark:bg-[#171D27] p-6">
              <h2 className="font-serif-editorial text-2xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
                Recent Reading History
              </h2>
              {user.history.length > 0 ? (
                <ul className="mt-3 divide-y divide-[#E9E6DF] dark:divide-[#212936]">
                  {user.history.map((h) => {
                    const art = articles.find((a) => a.id === h.articleId);
                    if (!art) return null;
                    return (
                      <li key={h.articleId} className="flex items-baseline justify-between gap-4 py-3">
                        <button
                          type="button"
                          onClick={() => navigate({ view: 'article', slug: art.slug })}
                          className="text-left font-serif-editorial text-base font-semibold text-[#171D27] dark:text-[#F2EFE9] hover:text-[#D65031] cursor-pointer"
                        >
                          {art.title}
                        </button>
                        <span className="shrink-0 font-mono-tabular text-xs text-[#4A5260] dark:text-[#A6B0BF]">
                          {formatRelativeOrDate(h.visitedAt)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-3 text-sm text-[#4A5260] dark:text-[#A6B0BF]">
                  Articles you open while signed in will appear here.
                </p>
              )}
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
