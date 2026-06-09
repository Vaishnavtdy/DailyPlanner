import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../config/supabase';
import type { CreateTaskInput, Task, TaskCategory, UpdateTaskInput } from '../types';

/**
 * Raw data-access layer for the `tasks` table. Screens/stores should go
 * through these functions (never call `supabase.from('tasks')` directly)
 * so the row <-> domain-model mapping lives in exactly one place.
 *
 * NOTE: The following columns require a DB migration before they are active:
 *   due_time TEXT, category TEXT, color TEXT,
 *   reminder_enabled BOOLEAN DEFAULT false, reminder_time TEXT
 */

interface TaskRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: Task['priority'];
  due_date: string | null;
  due_time?: string | null;
  category?: string | null;
  color?: string | null;
  reminder_enabled?: boolean | null;
  reminder_time?: string | null;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

function mapRowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? undefined,
    priority: row.priority,
    dueDate: row.due_date ?? undefined,
    dueTime: row.due_time ?? undefined,
    category: (row.category as TaskCategory) ?? undefined,
    color: row.color ?? undefined,
    reminderEnabled: row.reminder_enabled ?? false,
    reminderTime: row.reminder_time ?? undefined,
    completed: row.completed,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export async function fetchTasks(userId: string): Promise<Task[]> {
  const { data, error } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', userId)
    .order('due_date', { ascending: true });

  if (error) throw error;
  return (data as TaskRow[]).map(mapRowToTask);
}

export async function createTask(userId: string, input: CreateTaskInput): Promise<Task> {
  const { data, error } = await supabase
    .from('tasks')
    .insert({
      user_id: userId,
      title: input.title,
      description: input.description ?? null,
      priority: input.priority,
      due_date: input.dueDate ?? null,
      completed: false,
      // Extended columns — only sent when non-empty; require DB migration to persist.
      ...(input.dueTime ? { due_time: input.dueTime } : {}),
      ...(input.category ? { category: input.category } : {}),
      ...(input.color ? { color: input.color } : {}),
      ...(input.reminderEnabled
        ? {
            reminder_enabled: true,
            ...(input.reminderTime ? { reminder_time: input.reminderTime } : {}),
          }
        : {}),
    })
    .select()
    .single();

  if (error) throw error;
  return mapRowToTask(data as TaskRow);
}

export async function updateTask(input: UpdateTaskInput): Promise<Task> {
  const { id, ...rest } = input;
  const { data, error } = await supabase
    .from('tasks')
    .update({
      ...(rest.title !== undefined && { title: rest.title }),
      ...(rest.description !== undefined && { description: rest.description ?? null }),
      ...(rest.priority !== undefined && { priority: rest.priority }),
      ...(rest.dueDate !== undefined && { due_date: rest.dueDate ?? null }),
      // Extended columns — require DB migration; omitted when falsy to avoid errors on un-migrated schemas.
      ...(rest.dueTime ? { due_time: rest.dueTime } : {}),
      ...(rest.category ? { category: rest.category } : {}),
      ...(rest.color ? { color: rest.color } : {}),
      ...(rest.reminderEnabled
        ? {
            reminder_enabled: true,
            ...(rest.reminderTime ? { reminder_time: rest.reminderTime } : {}),
          }
        : {}),
      ...(rest.completed !== undefined && { completed: rest.completed }),
    })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return mapRowToTask(data as TaskRow);
}

export async function deleteTask(id: string): Promise<void> {
  const { error } = await supabase.from('tasks').delete().eq('id', id);
  if (error) throw error;
}

export async function toggleTaskCompletion(id: string, completed: boolean): Promise<Task> {
  return updateTask({ id, completed });
}

export interface TaskChangeHandlers {
  onInsert: (task: Task) => void;
  onUpdate: (task: Task) => void;
  onDelete: (taskId: string) => void;
}

/**
 * Opens a Realtime channel for the given user's rows in the `tasks` table so
 * changes made elsewhere (another device, the Supabase dashboard, etc.) are
 * reflected live.
 */
export function subscribeToTaskChanges(userId: string, handlers: TaskChangeHandlers): RealtimeChannel {
  return supabase
    .channel(`tasks-changes-${userId}`)
    .on<TaskRow>(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${userId}` },
      (payload: RealtimePostgresChangesPayload<TaskRow>) => {
        switch (payload.eventType) {
          case 'INSERT':
            handlers.onInsert(mapRowToTask(payload.new));
            break;
          case 'UPDATE':
            handlers.onUpdate(mapRowToTask(payload.new));
            break;
          case 'DELETE':
            if (payload.old.id) handlers.onDelete(payload.old.id);
            break;
        }
      },
    )
    .subscribe();
}

export function unsubscribeFromTaskChanges(channel: RealtimeChannel): void {
  supabase.removeChannel(channel);
}
