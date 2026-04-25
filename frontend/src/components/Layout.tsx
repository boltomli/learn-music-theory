import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';
import LanguageSwitcher from './LanguageSwitcher';
import Sidebar from './Sidebar';
import Breadcrumb from './Breadcrumb';
import BackendOfflineNotice from './BackendOfflineNotice';
import { useBackendStatus } from '../context/BackendContext';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { t } = useTranslation();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const isLanding = location.pathname === '/';
  const { backendOnline, loading, recheck } = useBackendStatus();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-white dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 z-50 flex items-center px-4 gap-4">
        {/* Mobile menu toggle */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="lg:hidden p-2 rounded-md text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label={sidebarOpen ? t('nav.closeMenu') : t('nav.menu')}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {sidebarOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>

        {/* Site title */}
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <span className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
            {t('site.title')}
          </span>
        </Link>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Back to Home (non-landing pages) */}
        {!isLanding && (
          <Link
            to="/"
            className="hidden sm:flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
            </svg>
            {t('nav.backToHome')}
          </Link>
        )}

        {/* Language switcher */}
        <LanguageSwitcher />
      </header>

      {/* Sidebar (hidden on landing page to give more space, but still accessible) */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main content */}
      <main className={`pt-16 min-h-screen transition-all duration-200 ${isLanding ? 'lg:pl-64' : 'lg:pl-64'}`}>
        <div className={`${isLanding ? '' : 'p-4 md:p-6 lg:p-8'}`}>
          {!isLanding && <Breadcrumb />}
          {!loading && !backendOnline && (
            <div className="mb-4">
              <BackendOfflineNotice onRetry={recheck} retrying={loading} />
            </div>
          )}
          {children}
        </div>
      </main>
    </div>
  );
}
