import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

const GROUP_IDS = [1, 2, 3, 4, 5] as const;
const PAGE_TYPES = ['intro', 'demo', 'quiz'] as const;

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const [manualExpanded, setManualExpanded] = useState<Set<number>>(new Set());

  // Parse groupId from pathname since Sidebar is outside Route components
  const groupMatch = location.pathname.match(/^\/group\/(\d+)\//);
  const currentGroupId = groupMatch ? Number(groupMatch[1]) : null;

  // A group is expanded if it was manually toggled or is the current group
  const isExpanded = (id: number) => {
    return manualExpanded.has(id) || id === currentGroupId;
  };

  const toggleGroup = (id: number) => {
    setManualExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const isActive = (groupId: number, pageType: string) => {
    return location.pathname === `/group/${groupId}/${pageType}`;
  };

  const isGroupActive = (groupId: number) => {
    return location.pathname.startsWith(`/group/${groupId}/`);
  };

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-30 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-16 left-0 bottom-0 w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 overflow-y-auto z-40 transition-transform duration-200 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
        aria-label="Navigation"
      >
        <nav className="p-4">
          <ul className="space-y-1">
            {GROUP_IDS.map((id) => (
              <li key={id}>
                {/* Group header */}
                <button
                  onClick={() => toggleGroup(id)}
                  className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-left text-sm font-medium transition-colors ${
                    isGroupActive(id)
                      ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300'
                      : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'
                  }`}
                >
                  <span className="w-6 h-6 flex items-center justify-center bg-indigo-100 dark:bg-indigo-800 text-indigo-600 dark:text-indigo-300 rounded-full text-xs font-bold flex-shrink-0">
                    {id}
                  </span>
                  <span className="flex-1 truncate">{t(`groups.${id}.name`)}</span>
                  <svg
                    className={`w-4 h-4 flex-shrink-0 transition-transform duration-150 ${
                      isExpanded(id) ? 'rotate-90' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>

                {/* Sub-pages */}
                {isExpanded(id) && (
                  <ul className="ml-8 mt-1 space-y-0.5">
                    {PAGE_TYPES.map((pageType) => (
                      <li key={pageType}>
                        <Link
                          to={`/group/${id}/${pageType}`}
                          onClick={onClose}
                          className={`block px-3 py-1.5 rounded-md text-sm transition-colors ${
                            isActive(id, pageType)
                              ? 'bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 font-medium'
                              : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                          }`}
                        >
                          {t(`groups.${id}.${pageType}`)}
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </aside>
    </>
  );
}
