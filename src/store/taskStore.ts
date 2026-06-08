import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as tasksApi from '../api/tasks';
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

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      fetchTasks: async (userId) => {
        set({ isLoading: true, error: null });
        try {
          const tasks = await tasksApi.fetchTasks(userId);
          set({ tasks, isLoading: false });
        } catch (error) {
          set({ isLoading: false, error: errorMessage(error) });
        }
      },

      addTask: async (userId, input) => {
        set({ error: null });
        try {
          const task = await tasksApi.createTask(userId, input);
          set({ tasks: [task, ...get().tasks] });
        } catch (error) {
          set({ error: errorMessage(error) });
        }
      },

      editTask: async (input) => {
        set({ error: null });
        try {
          const updated = await tasksApi.updateTask(input);
          set({
            tasks: get().tasks.map((task) => (task.id === updated.id ? updated : task)),
          });
        } catch (error) {
          set({ error: errorMessage(error) });
        }
      },

      removeTask: async (id) => {
        const previousTasks = get().tasks;
        // Optimistic update — feels instant, rolled back on failure.
        set({ tasks: previousTasks.filter((task) => task.id !== id), error: null });
        try {
          await tasksApi.deleteTask(id);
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
        } catch (error) {
          set({ tasks: previousTasks, error: errorMessage(error) });
        }
      },

      clearError: () => set({ error: null }),

      reset: () => set(initialState),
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
