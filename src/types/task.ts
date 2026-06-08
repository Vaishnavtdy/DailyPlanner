/**
 * Task priority levels. Kept as a union (not enum) so it serializes cleanly
 * to/from Supabase's `text` columns and JSON payloads.
 */
export type Priority = 'low' | 'medium' | 'high';

export const PRIORITIES: Priority[] = ['low', 'medium', 'high'];

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  /** ISO-8601 date string, e.g. "2026-06-07" or full timestamp */
  dueDate: string;
  completed: boolean;
  /** ISO-8601 timestamp */
  createdAt: string;
  /** ISO-8601 timestamp */
  updatedAt: string;
}

/** Payload accepted when creating a task — server fills in the generated fields. */
export type CreateTaskInput = Pick<Task, 'title' | 'description' | 'priority' | 'dueDate'>;

/** Payload accepted when editing a task — every field is optional except `id`. */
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
