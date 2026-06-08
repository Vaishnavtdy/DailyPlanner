import { useMemo } from 'react';
import { useTaskStore } from '../store/taskStore';
import type { TaskStats } from '../types';
import { isOverdue, isToday } from '../utils/date';

/**
 * Derives dashboard statistics from the task list. Memoized on the task
 * array reference so it only recomputes when tasks actually change.
 */
export function useTaskStats(): TaskStats {
  const tasks = useTaskStore((state) => state.tasks);

  return useMemo<TaskStats>(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const overdue = tasks.filter((task) => !task.completed && isOverdue(task.dueDate)).length;

    return {
      total,
      completed,
      pending: total - completed,
      overdue,
    };
  }, [tasks]);
}

/** Tasks due today, pending first, then completed. */
export function useTodaysTasks() {
  const tasks = useTaskStore((state) => state.tasks);

  return useMemo(
    () =>
      tasks
        .filter((task) => isToday(task.dueDate))
        .sort((a, b) => Number(a.completed) - Number(b.completed)),
    [tasks],
  );
}
