import type { RealtimeChannel } from '@supabase/supabase-js';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as tasksApi from '../api/tasks';
import { useNotificationStore } from './notificationStore';
import type { CreateTaskInput, Task, UpdateTaskInput } from '../types';
import { StorageKeys, zustandMMKVStorage } from '../utils/storage';

interface TaskStoreState {
  tasks: Task[];
  isLoading: boolean;
  error: string | null;
}

interface TaskStoreActions {
  fetchTasks: (userId: string) => Promise<void>;
  addTask: (userId: string, input: CreateTaskInput) => Promise<void>;
  editTask: (input: UpdateTaskInput) => Promise<void>;
  removeTask: (id: string) => Promise<void>;
  toggleComplete: (id: string, completed: boolean) => Promise<void>;
  subscribeToRealtime: (userId: string) => void;
  unsubscribeFromRealtime: () => void;
  clearError: () => void;
  reset: () => void;
}

type TaskStore = TaskStoreState & TaskStoreActions;

const initialState: TaskStoreState = {
  tasks: [],
  isLoading: false,
  error: null,
};

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : 'Something went wrong';
}

// Lives outside the store: a Realtime channel handle isn't serializable
// state, just a live subscription this module owns the lifecycle of.
let realtimeChannel: RealtimeChannel | null = null;
let realtimeUserId: string | null = null;

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      fetchTasks: async (userId) => {
        set({ isLoading: true, error: null });
        try {
          const tasks = await tasksApi.fetchTasks(userId);
          set({ tasks, isLoading: false });
          get().subscribeToRealtime(userId);
        } catch (error) {
          set({ isLoading: false, error: errorMessage(error) });
        }
      },

      addTask: async (userId, input) => {
        set({ error: null });
        try {
          const task = await tasksApi.createTask(userId, input);
          set({ tasks: [task, ...get().tasks] });
          useNotificationStore.getState().syncTaskReminder(task);
        } catch (error) {
          const msg = errorMessage(error);
          set({ error: msg });
          throw new Error(msg);
        }
      },

      editTask: async (input) => {
        set({ error: null });
        try {
          const updated = await tasksApi.updateTask(input);
          set({
            tasks: get().tasks.map((task) => (task.id === updated.id ? updated : task)),
          });
          useNotificationStore.getState().syncTaskReminder(updated);
        } catch (error) {
          const msg = errorMessage(error);
          set({ error: msg });
          throw new Error(msg);
        }
      },

      removeTask: async (id) => {
        const previousTasks = get().tasks;
        // Optimistic update — feels instant, rolled back on failure.
        set({ tasks: previousTasks.filter((task) => task.id !== id), error: null });
        try {
          await tasksApi.deleteTask(id);
          useNotificationStore.getState().cancelTaskReminder(id);
        } catch (error) {
          set({ tasks: previousTasks, error: errorMessage(error) });
        }
      },

      toggleComplete: async (id, completed) => {
        const previousTasks = get().tasks;
        set({
          tasks: previousTasks.map((task) => (task.id === id ? { ...task, completed } : task)),
        });
        try {
          const updated = await tasksApi.toggleTaskCompletion(id, completed);
          set({
            tasks: get().tasks.map((task) => (task.id === updated.id ? updated : task)),
          });
          // Completing a task cancels its reminder; reopening it reschedules.
          useNotificationStore.getState().syncTaskReminder(updated);
        } catch (error) {
          set({ tasks: previousTasks, error: errorMessage(error) });
        }
      },

      subscribeToRealtime: (userId) => {
        if (realtimeChannel && realtimeUserId === userId) return;
        get().unsubscribeFromRealtime();
        realtimeChannel = tasksApi.subscribeToTaskChanges(userId, {
          // Remote inserts can echo our own optimistic adds — skip duplicates.
          onInsert: (task) =>
            set((state) =>
              state.tasks.some((existing) => existing.id === task.id)
                ? state
                : { tasks: [task, ...state.tasks] },
            ),
          onUpdate: (task) =>
            set((state) => ({
              tasks: state.tasks.map((existing) => (existing.id === task.id ? task : existing)),
            })),
          onDelete: (id) =>
            set((state) => ({ tasks: state.tasks.filter((existing) => existing.id !== id) })),
        });
        realtimeUserId = userId;
      },

      unsubscribeFromRealtime: () => {
        if (realtimeChannel) {
          tasksApi.unsubscribeFromTaskChanges(realtimeChannel);
          realtimeChannel = null;
          realtimeUserId = null;
        }
      },

      clearError: () => set({ error: null }),

      reset: () => {
        get().unsubscribeFromRealtime();
        set(initialState);
      },
    }),
    {
      name: StorageKeys.TASK_STORE,
      storage: createJSONStorage(() => zustandMMKVStorage),
      // Cache the last known task list so the dashboard has something to
      // show offline/while refetching; loading/error flags stay ephemeral.
      partialize: (state) => ({ tasks: state.tasks }),
    },
  ),
);
