import { useTranslation } from 'react-i18next';
import { useParams, Link } from 'react-router-dom';

export default function GroupQuiz() {
  const { groupId } = useParams<{ groupId: string }>();
  const { t } = useTranslation();

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-8">
        {t(`group${groupId}.quiz.title`)}
      </h1>

      <div className="bg-white dark:bg-gray-800 rounded-lg p-8 shadow-sm border border-gray-100 dark:border-gray-700 text-center">
        <p className="text-gray-500 dark:text-gray-400">
          Quiz content coming soon
        </p>
      </div>

      <div className="mt-8 flex gap-4">
        <Link
          to={`/group/${groupId}/demo`}
          className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
        >
          ← {t(`groups.${groupId}.demo`)}
        </Link>
        <Link
          to="/"
          className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
        >
          {t('nav.home')}
        </Link>
      </div>
    </div>
  );
}
