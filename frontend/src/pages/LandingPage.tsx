import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useProgress, type GroupStatus } from '../hooks/useProgress';

const GROUP_IDS = [1, 2, 3, 4, 5] as const;

function ProgressIndicator({ status }: { status: GroupStatus }) {
  const { t } = useTranslation();

  if (status === 'unstarted') {
    return (
      <div className="flex items-center gap-1.5 mt-3">
        <svg className="w-4 h-4 text-gray-400 dark:text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <circle cx="12" cy="12" r="10" strokeWidth="2" />
        </svg>
        <span className="text-xs text-gray-400 dark:text-gray-500">{t('progress.unstarted')}</span>
      </div>
    );
  }

  if (status === 'completed') {
    return (
      <div className="flex items-center gap-1.5 mt-3">
        <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
        </svg>
        <span className="text-xs text-green-600 dark:text-green-400 font-medium">{t('progress.completed')}</span>
      </div>
    );
  }

  // in-progress
  return (
    <div className="flex items-center gap-1.5 mt-3">
      <svg className="w-4 h-4 text-amber-500" fill="currentColor" viewBox="0 0 24 24">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-6h2v2h-2zm0-8h2v6h-2z" />
      </svg>
      <span className="text-xs text-amber-600 dark:text-amber-400 font-medium">{t('progress.inProgress')}</span>
    </div>
  );
}

export default function LandingPage() {
  const { t } = useTranslation();
  const { getGroupStatus } = useProgress();

  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <header className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold text-indigo-900 dark:text-indigo-200 mb-4">
          {t('site.title')}
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
          {t('site.description')}
        </p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {GROUP_IDS.map((id) => {
          const status = getGroupStatus(id);

          return (
            <Link
              key={id}
              to={`/group/${id}/intro`}
              className="group block p-6 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow border border-gray-100 dark:border-gray-700"
            >
              <div className="flex items-center mb-3">
                <span className="w-8 h-8 flex items-center justify-center bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-full font-bold text-sm mr-3">
                  {id}
                </span>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  {t(`groups.${id}.name`)}
                </h2>
              </div>
              <p className="text-gray-500 dark:text-gray-400 text-sm">
                {t(`groups.${id}.description`)}
              </p>
              <div className="mt-4 flex gap-2">
                <span className="text-xs px-2 py-1 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded">
                  {t(`groups.${id}.intro`)}
                </span>
                <span className="text-xs px-2 py-1 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded">
                  {t(`groups.${id}.demo`)}
                </span>
                <span className="text-xs px-2 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded">
                  {t(`groups.${id}.quiz`)}
                </span>
              </div>

              {/* Progress indicator */}
              <ProgressIndicator status={status} />
            </Link>
          );
        })}
      </div>

      {/* Summary link */}
      <div className="mt-10 text-center">
        <Link
          to="/summary"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
          {t('summary.title')}
        </Link>
      </div>
    </div>
  );
}
