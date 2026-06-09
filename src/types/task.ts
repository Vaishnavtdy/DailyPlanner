export type Priority = 'low' | 'medium' | 'high';
export type TaskCategory = 'work' | 'personal' | 'health' | 'study' | 'other';

export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];
export const TASK_CATEGORIES: TaskCategory[] = ['work', 'personal', 'health', 'study', 'other'];

export interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  /** ISO-8601 date string e.g. "2026-06-07" */
  dueDate?: string;
  /** 24-hour time string e.g. "14:30" */
  dueTime?: string;
  category?: TaskCategory;
  /** Hex color string e.g. "#4F6BFE" */
  color?: string;
  reminderEnabled: boolean;
  /** 24-hour time string e.g. "13:00" */
  reminderTime?: string;
  completed: boolean;
  /** ISO-8601 timestamp */
  createdAt: string;
  /** ISO-8601 timestamp */
  updatedAt: string;
}

export type CreateTaskInput = {
  title: string;
  description?: string;
  priority: Priority;
  dueDate?: string;
  dueTime?: string;
  category?: TaskCategory;
  color?: string;
  reminderEnabled: boolean;
  reminderTime?: string;
};

export type UpdateTaskInput = Partial<Omit<Task, 'id' | 'createdAt' | 'updatedAt'>> & {
  id: string;
};

export interface TaskStats {
  total: number;
  completed: number;
  pending: number;
  overdue: number;
  /** Share of all tasks marked complete, 0-100. */
  completionPercentage: number;
  /** Priority-weighted completion rate minus an overdue penalty, 0-100. */
  productivityScore: number;
}
