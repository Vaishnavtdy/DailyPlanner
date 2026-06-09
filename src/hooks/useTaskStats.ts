import { useMemo } from 'react';
import { useTaskStore } from '../store/taskStore';
import type { Priority, Task, TaskStats } from '../types';
import { isOverdue, isToday } from '../utils/date';

const PRIORITY_WEIGHT: Record<Priority, number> = { low: 1, medium: 2, high: 3 };
const OVERDUE_PENALTY = 10;

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

function isTaskOverdue(task: Task): boolean {
  return !!task.dueDate && !task.completed && isOverdue(task.dueDate);
}

function computeProductivityScore(tasks: Task[]): number {
  if (tasks.length === 0) return 100;

  const totalWeight = tasks.reduce((sum, task) => sum + PRIORITY_WEIGHT[task.priority], 0);
  const completedWeight = tasks
    .filter((task) => task.completed)
    .reduce((sum, task) => sum + PRIORITY_WEIGHT[task.priority], 0);
  const overdueCount = tasks.filter(isTaskOverdue).length;

  const weightedCompletion = (completedWeight / totalWeight) * 100;
  return clampScore(weightedCompletion - overdueCount * OVERDUE_PENALTY);
}

export function useTaskStats(): TaskStats {
  const tasks = useTaskStore((state) => state.tasks);

  return useMemo<TaskStats>(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const overdue = tasks.filter(isTaskOverdue).length;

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
        .filter((task) => task.dueDate && isToday(task.dueDate))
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
        .filter(isTaskOverdue)
        .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime()),
    [tasks],
  );
}
