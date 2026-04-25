import { useState, useCallback, useEffect } from 'react';

const PROGRESS_KEY = 'music-theory-progress';

export interface GroupProgress {
  visitedPages: string[]; // e.g., ['intro', 'demo', 'quiz']
  quizScore: number | null; // null = not attempted, 0-100 = percentage
  quizTotal: number | null;
}

export interface ProgressData {
  groups: Record<number, GroupProgress>;
}

function getDefaultProgress(): ProgressData {
  const groups: Record<number, GroupProgress> = {};
  for (let i = 1; i <= 5; i++) {
    groups[i] = { visitedPages: [], quizScore: null, quizTotal: null };
  }
  return { groups };
}

function loadProgress(): ProgressData {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressData;
      // Ensure all 5 groups exist
      for (let i = 1; i <= 5; i++) {
        if (!parsed.groups[i]) {
          parsed.groups[i] = { visitedPages: [], quizScore: null, quizTotal: null };
        }
      }
      return parsed;
    }
  } catch {
    // Ignore parse errors
  }
  return getDefaultProgress();
}

function saveProgress(data: ProgressData): void {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(data));
}

export type GroupStatus = 'unstarted' | 'in-progress' | 'completed';

function getGroupStatus(group: GroupProgress): GroupStatus {
  if (group.visitedPages.length === 0) {
    return 'unstarted';
  }
  if (group.quizScore !== null) {
    return 'completed';
  }
  return 'in-progress';
}

export function useProgress() {
  const [progress, setProgress] = useState<ProgressData>(loadProgress);

  // Persist to localStorage whenever progress changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const markVisited = useCallback((groupId: number, pageType: string) => {
    setProgress((prev) => {
      const group = prev.groups[groupId];
      if (!group || group.visitedPages.includes(pageType)) {
        return prev;
      }
      return {
        ...prev,
        groups: {
          ...prev.groups,
          [groupId]: {
            ...group,
            visitedPages: [...group.visitedPages, pageType],
          },
        },
      };
    });
  }, []);

  const recordQuizScore = useCallback((groupId: number, score: number, total: number) => {
    setProgress((prev) => ({
      ...prev,
      groups: {
        ...prev.groups,
        [groupId]: {
          ...prev.groups[groupId],
          quizScore: score,
          quizTotal: total,
          visitedPages: prev.groups[groupId].visitedPages.includes('quiz')
            ? prev.groups[groupId].visitedPages
            : [...prev.groups[groupId].visitedPages, 'quiz'],
        },
      },
    }));
  }, []);

  const getGroupProgress = useCallback((groupId: number): GroupProgress => {
    return progress.groups[groupId] || { visitedPages: [], quizScore: null, quizTotal: null };
  }, [progress]);

  const getGroupStatusForId = useCallback((groupId: number): GroupStatus => {
    return getGroupStatus(getGroupProgress(groupId));
  }, [getGroupProgress]);

  const resetProgress = useCallback(() => {
    const defaultProgress = getDefaultProgress();
    setProgress(defaultProgress);
  }, []);

  return {
    progress,
    markVisited,
    recordQuizScore,
    getGroupProgress,
    getGroupStatus: getGroupStatusForId,
    resetProgress,
  };
}

export default useProgress;
