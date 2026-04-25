import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function Breadcrumb() {
  const { t } = useTranslation();
  const location = useLocation();

  // Don't show breadcrumb on landing page
  if (location.pathname === '/') {
    return null;
  }

  // Parse groupId and pageType from pathname since Breadcrumb is outside Route components
  const groupMatch = location.pathname.match(/^\/group\/(\d+)\/(intro|demo|quiz)$/);
  const groupId = groupMatch ? groupMatch[1] : null;
  const pageType = groupMatch ? groupMatch[2] : null;

  return (
    <nav aria-label={t('nav.breadcrumb')} className="mb-6">
      <ol className="flex items-center text-sm text-gray-500 dark:text-gray-400">
        <li>
          <Link
            to="/"
            className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
          >
            {t('nav.home')}
          </Link>
        </li>
        {groupId && (
          <>
            <li className="mx-2 text-gray-300 dark:text-gray-600" aria-hidden="true">
              &gt;
            </li>
            <li>
              <span className="text-gray-700 dark:text-gray-300">
                {t(`groups.${groupId}.name`)}
              </span>
            </li>
          </>
        )}
        {pageType && groupId && (
          <>
            <li className="mx-2 text-gray-300 dark:text-gray-600" aria-hidden="true">
              &gt;
            </li>
            <li>
              <span className="text-gray-900 dark:text-white font-medium">
                {t(`groups.${groupId}.${pageType}`)}
              </span>
            </li>
          </>
        )}
      </ol>
    </nav>
  );
}
