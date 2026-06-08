import { useMemo } from 'react';
import { useTaskStore } from '../store/taskStore';
import type { Priority, Task, TaskStats } from '../types';
import { isOverdue, isToday } from '../utils/date';

/** Higher-priority work counts for more when weighing the productivity score. */
const PRIORITY_WEIGHT: Record<Priority, number> = { low: 1, medium: 2, high: 3 };

/** Points knocked off the productivity score for each task left overdue. */
const OVERDUE_PENALTY = 10;

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Blends priority-weighted completion (finishing high-priority work counts
 * more than low-priority busywork) with a flat penalty per overdue task, so
 * a pile of missed deadlines drags the score down even if raw completion
 * looks fine. An empty list reads as a clean slate (100), not a failing one.
 */
function computeProductivityScore(tasks: Task[]): number {
  if (tasks.length === 0) return 100;

  const totalWeight = tasks.reduce((sum, task) => sum + PRIORITY_WEIGHT[task.priority], 0);
  const completedWeight = tasks
    .filter((task) => task.completed)
    .reduce((sum, task) => sum + PRIORITY_WEIGHT[task.priority], 0);
  const overdueCount = tasks.filter((task) => !task.completed && isOverdue(task.dueDate)).length;

  const weightedCompletion = (completedWeight / totalWeight) * 100;
  return clampScore(weightedCompletion - overdueCount * OVERDUE_PENALTY);
}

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
      completionPercentage: total === 0 ? 0 : clampScore((completed / total) * 100),
      productivityScore: computeProductivityScore(tasks),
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

/** Incomplete tasks past their due date, oldest deadline first. */
export function useOverdueTasks() {
  const tasks = useTaskStore((state) => state.tasks);

  return useMemo(
    () =>
      tasks
        .filter((task) => !task.completed && isOverdue(task.dueDate))
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()),
    [tasks],
  );
}
