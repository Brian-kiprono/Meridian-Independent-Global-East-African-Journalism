/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppProvider, useApp } from './context/AppContext';
import { Header } from './components/Header';
import { BreakingStrip } from './components/BreakingStrip';
import { Footer } from './components/Footer';
import { AudioMiniPlayer } from './components/AudioMiniPlayer';
import { HomePage } from './pages/HomePage';
import { CategoryPage } from './pages/CategoryPage';
import { ArticlePage } from './pages/ArticlePage';
import { LivePage } from './pages/LivePage';
import { MultimediaPage } from './pages/MultimediaPage';
import { SearchPage } from './pages/SearchPage';
import { AccountPage } from './pages/AccountPage';
import { CmsPage } from './pages/CmsPage';
import { StandardsPage } from './pages/StandardsPage';

function MainRouter() {
  const { route, loading, error, refreshEditorialData, audioState, toast } = useApp();

  const renderPage = () => {
    if (loading) {
      return (
        <div className="mx-auto max-w-[1280px] px-4 py-12 sm:px-6">
          <div className="grid gap-8 lg:grid-cols-12 animate-pulse">
            <div className="lg:col-span-7 space-y-4">
              <div className="aspect-video w-full bg-[#E9E6DF] dark:bg-[#212936]" />
              <div className="h-8 w-5/6 bg-[#E9E6DF] dark:bg-[#212936]" />
              <div className="h-4 w-2/3 bg-[#E9E6DF] dark:bg-[#212936]" />
            </div>
            <div className="lg:col-span-5 space-y-4">
              <div className="h-32 w-full bg-[#E9E6DF] dark:bg-[#212936]" />
              <div className="h-32 w-full bg-[#E9E6DF] dark:bg-[#212936]" />
              <div className="h-32 w-full bg-[#E9E6DF] dark:bg-[#212936]" />
            </div>
          </div>
        </div>
      );
    }

    if (error) {
      return (
        <div className="mx-auto max-w-[680px] px-4 py-20 text-center">
          <h1 className="font-serif-editorial text-3xl font-bold text-[#171D27] dark:text-[#F2EFE9]">
            Unable to Load Editorial Desk
          </h1>
          <p className="mt-2 text-sm text-[#4A5260] dark:text-[#A6B0BF]">{error}</p>
          <button
            type="button"
            onClick={refreshEditorialData}
            className="mt-5 px-5 py-2.5 text-xs font-semibold bg-[#171D27] dark:bg-[#F2EFE9] text-[#F7F5F0] dark:text-[#11161F] cursor-pointer"
          >
            Retry Connection
          </button>
        </div>
      );
    }

    switch (route.view) {
      case 'home':
        return <HomePage />;
      case 'category':
        return <CategoryPage slug={route.slug} />;
      case 'article':
        return <ArticlePage slug={route.slug} />;
      case 'live':
        return <LivePage slug={route.slug} />;
      case 'multimedia':
        return <MultimediaPage />;
      case 'search':
        return <SearchPage initialQuery={route.query || ''} />;
      case 'account':
        return <AccountPage />;
      case 'cms':
        return <CmsPage />;
      case 'standards':
        return <StandardsPage />;
    }
  };

  const routeKey = `${route.view}-${'slug' in route ? route.slug || '' : ''}-${'query' in route ? route.query || '' : ''}`;

  return (
    <div className={`min-h-screen flex flex-col bg-[#F7F5F0] dark:bg-[#11161F] text-[#171D27] dark:text-[#F2EFE9] ${audioState.item ? 'pb-20' : ''}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#171D27] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to content
      </a>

      <Header />
      <BreakingStrip />

      <main id="main-content" className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={routeKey}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderPage()}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      <AudioMiniPlayer />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 border border-[#DCD7CC] dark:border-[#2C3647] bg-[#171D27] dark:bg-[#F2EFE9] px-4 py-2.5 text-xs font-medium text-[#F7F5F0] dark:text-[#11161F] shadow-xl"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <MainRouter />
      </AppProvider>
    </MotionConfig>
  );
}

