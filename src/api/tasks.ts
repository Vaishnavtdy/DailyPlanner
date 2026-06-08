import type { RealtimeChannel, RealtimePostgresChangesPayload } from '@supabase/supabase-js';
import { supabase } from '../config/supabase';
import type { CreateTaskInput, Task, UpdateTaskInput } from '../types';

/**
 * Raw data-access layer for the `tasks` table. Screens/stores should go
 * through these functions (never call `supabase.from('tasks')` directly)
 * so the row <-> domain-model mapping lives in exactly one place.
 */

interface TaskRow {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  priority: Task['priority'];
  due_date: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
}

function mapRowToTask(row: TaskRow): Task {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? '',
    priority: row.priority,
    dueDate: row.due_date,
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
      description: input.description,
      priority: input.priority,
      due_date: input.dueDate,
      completed: false,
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
      ...(rest.description !== undefined && { description: rest.description }),
      ...(rest.priority !== undefined && { priority: rest.priority }),
      ...(rest.dueDate !== undefined && { due_date: rest.dueDate }),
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
 * reflected live. Mapping stays here, alongside the rest of the row <->
 * domain-model translation — handlers only ever see domain `Task` objects.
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
