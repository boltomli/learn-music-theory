import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { useProgress } from '../hooks/useProgress';

const GROUP_IDS = [1, 2, 3, 4, 5] as const;

function getScoreColor(percentage: number): string {
  if (percentage >= 80) return 'text-green-600 dark:text-green-400';
  if (percentage >= 60) return 'text-amber-600 dark:text-amber-400';
  return 'text-red-600 dark:text-red-400';
}

function getScoreBg(percentage: number): string {
  if (percentage >= 80) return 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800';
  if (percentage >= 60) return 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800';
  return 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800';
}

function getProgressBarColor(percentage: number): string {
  if (percentage >= 80) return 'bg-green-500';
  if (percentage >= 60) return 'bg-amber-500';
  return 'bg-red-500';
}

function getGradeLabel(percentage: number, t: (key: string) => string): string {
  if (percentage >= 80) return t('summary.excellent');
  if (percentage >= 60) return t('summary.good');
  return t('summary.needsPractice');
}

export default function SummaryPage() {
  const { t } = useTranslation();
  const { getGroupProgress, resetProgress } = useProgress();

  const groupData = GROUP_IDS.map((id) => {
    const progress = getGroupProgress(id);
    const percentage = progress.quizScore !== null && progress.quizTotal !== null && progress.quizTotal > 0
      ? Math.round((progress.quizScore / progress.quizTotal) * 100)
      : null;
    return { id, progress, percentage };
  });

  const completedGroups = groupData.filter((g) => g.percentage !== null).length;
  const totalScore = groupData.reduce((sum, g) => sum + (g.progress.quizScore ?? 0), 0);
  const totalPossible = groupData.reduce((sum, g) => sum + (g.progress.quizTotal ?? 0), 0);
  const overallPercentage = totalPossible > 0 ? Math.round((totalScore / totalPossible) * 100) : null;

  const handleReset = () => {
    if (window.confirm(t('summary.resetConfirm'))) {
      resetProgress();
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <header className="text-center mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-indigo-900 dark:text-indigo-200 mb-2">
          {t('summary.title')}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {t('summary.subtitle')}
        </p>
      </header>

      {/* Overall Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        {/* Overall Score */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t('summary.overallScore')}</p>
          {overallPercentage !== null ? (
            <>
              <p className={`text-4xl font-bold ${getScoreColor(overallPercentage)}`}>
                {overallPercentage}%
              </p>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                {getGradeLabel(overallPercentage, t)}
              </p>
            </>
          ) : (
            <p className="text-2xl font-bold text-gray-300 dark:text-gray-600">—</p>
          )}
        </div>

        {/* Groups Completed */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t('summary.completedGroups')}</p>
          <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400">
            {completedGroups}
            <span className="text-lg text-gray-400 dark:text-gray-500"> / 5</span>
          </p>
        </div>

        {/* Total Points */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-100 dark:border-gray-700 text-center">
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{t('summary.totalPoints')}</p>
          <p className="text-4xl font-bold text-purple-600 dark:text-purple-400">
            {totalScore}
            <span className="text-lg text-gray-400 dark:text-gray-500"> / {totalPossible}</span>
          </p>
        </div>
      </div>

      {/* No scores message */}
      {completedGroups === 0 && (
        <div className="text-center py-12 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-100 dark:border-gray-700 mb-8">
          <svg className="w-16 h-16 mx-auto text-gray-300 dark:text-gray-600 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
            {t('summary.noScores')}
          </p>
        </div>
      )}

      {/* Per-Group Cards */}
      {completedGroups > 0 && (
        <div className="space-y-4 mb-8">
          {groupData.map(({ id, progress, percentage }) => (
            <div
              key={id}
              className={`rounded-xl shadow-md border p-5 ${
                percentage !== null
                  ? getScoreBg(percentage)
                  : 'bg-white dark:bg-gray-800 border-gray-100 dark:border-gray-700'
              }`}
            >
              <div className="flex items-center justify-between flex-wrap gap-3">
                {/* Group info */}
                <div className="flex items-center gap-3">
                  <span className="w-10 h-10 flex items-center justify-center bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-300 rounded-full font-bold text-lg">
                    {id}
                  </span>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {t(`groups.${id}.name`)}
                    </h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {t(`groups.${id}.description`)}
                    </p>
                  </div>
                </div>

                {/* Score */}
                <div className="flex items-center gap-4">
                  {percentage !== null ? (
                    <div className="text-right">
                      <p className={`text-2xl font-bold ${getScoreColor(percentage)}`}>
                        {percentage}%
                      </p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {progress.quizScore}/{progress.quizTotal} {t('summary.groupScore').toLowerCase()}
                      </p>
                    </div>
                  ) : (
                    <span className="text-sm text-gray-400 dark:text-gray-500 italic">
                      {t('summary.quizNotTaken')}
                    </span>
                  )}

                  {/* Link to group */}
                  <Link
                    to={`/group/${id}/quiz`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors"
                  >
                    {t('summary.viewDetails')}
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </div>
              </div>

              {/* Progress bar */}
              {percentage !== null && (
                <div className="mt-3 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${getProgressBarColor(percentage)}`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
          {t('summary.backToHome')}
        </Link>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
          {t('summary.resetProgress')}
        </button>
      </div>
    </div>
  );
}
