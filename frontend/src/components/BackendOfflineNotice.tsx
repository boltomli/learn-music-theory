import { useTranslation } from 'react-i18next';

interface BackendOfflineNoticeProps {
  /** Callback to retry the backend connection. */
  onRetry?: () => void;
  /** Whether the retry is in progress. */
  retrying?: boolean;
}

/**
 * A non-blocking notice banner shown when the backend is offline.
 * Displays a user-friendly message and an optional retry button.
 */
export default function BackendOfflineNotice({
  onRetry,
  retrying = false,
}: BackendOfflineNoticeProps) {
  const { t } = useTranslation();

  return (
    <div
      role="status"
      className="rounded-lg border border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40 p-4 text-sm text-amber-800 dark:text-amber-200 flex items-start gap-3"
    >
      {/* Warning icon */}
      <svg
        className="w-5 h-5 flex-shrink-0 mt-0.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 9v2m0 4h.01M10.29 3.86l-8.6 14.86A1 1 0 002.55 20h16.9a1 1 0 00.86-1.28l-8.6-14.86a1 1 0 00-1.72 0z"
        />
      </svg>

      <div className="flex-1">
        <p className="font-medium">{t('backend.offlineTitle')}</p>
        <p className="mt-0.5 opacity-80">{t('backend.offlineDesc')}</p>
      </div>

      {onRetry && (
        <button
          onClick={onRetry}
          disabled={retrying}
          className="flex-shrink-0 rounded-md border border-amber-400 dark:border-amber-600 px-3 py-1.5 text-xs font-medium text-amber-800 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/50 transition-colors disabled:opacity-50"
        >
          {retrying ? t('backend.retrying') : t('backend.retry')}
        </button>
      )}
    </div>
  );
}
