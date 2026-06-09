import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import * as notifications from '../services/notificationService';
import type { Task } from '../types';
import { StorageKeys, zustandMMKVStorage } from '../utils/storage';

export interface ReminderTime {
  hour: number;
  minute: number;
}

const DEFAULT_DAILY_REMINDER_TIME: ReminderTime = { hour: 8, minute: 0 };

interface NotificationStoreState {
  /** Whether the OS has granted permission to show notifications. */
  permissionGranted: boolean;
  /** Reminder fired at each task's due moment. */
  dueRemindersEnabled: boolean;
  /** Recurring daily nudge to review the day's plan. */
  dailyReminderEnabled: boolean;
  dailyReminderTime: ReminderTime;
}

interface NotificationStoreActions {
  /** Requests permission and restores any previously-enabled recurring reminder. Call once at app start. */
  initialize: () => Promise<void>;
  /** Toggles per-task due reminders; `tasks` lets us bulk schedule/cancel for tasks that already exist. */
  setDueRemindersEnabled: (enabled: boolean, tasks: Task[]) => Promise<void>;
  setDailyReminderEnabled: (enabled: boolean) => Promise<void>;
  setDailyReminderTime: (time: ReminderTime) => Promise<void>;
  /** (Re)schedules or cancels a single task's reminder based on current settings — called by the task store on mutations. */
  syncTaskReminder: (task: Task) => Promise<void>;
  cancelTaskReminder: (taskId: string) => Promise<void>;
}

type NotificationStore = NotificationStoreState & NotificationStoreActions;

export const useNotificationStore = create<NotificationStore>()(
  persist(
    (set, get) => ({
      permissionGranted: false,
      dueRemindersEnabled: true,
      dailyReminderEnabled: false,
      dailyReminderTime: DEFAULT_DAILY_REMINDER_TIME,

      initialize: async () => {
        const granted = await notifications.requestNotificationPermission();
        set({ permissionGranted: granted });
        if (!granted) return;

        const { dailyReminderEnabled, dailyReminderTime } = get();
        if (dailyReminderEnabled) {
          await notifications.scheduleDailyReminder(dailyReminderTime.hour, dailyReminderTime.minute);
        }
      },

      setDueRemindersEnabled: async (enabled, tasks) => {
        set({ dueRemindersEnabled: enabled });
        if (!get().permissionGranted) return;

        if (enabled) {
          await notifications.syncAllTaskDueReminders(tasks);
        } else {
          await notifications.cancelAllTaskDueReminders();
        }
      },

      setDailyReminderEnabled: async (enabled) => {
        set({ dailyReminderEnabled: enabled });
        if (!get().permissionGranted) return;

        if (enabled) {
          const { hour, minute } = get().dailyReminderTime;
          await notifications.scheduleDailyReminder(hour, minute);
        } else {
          await notifications.cancelDailyReminder();
        }
      },

      setDailyReminderTime: async (time) => {
        set({ dailyReminderTime: time });
        if (!get().permissionGranted || !get().dailyReminderEnabled) return;

        await notifications.scheduleDailyReminder(time.hour, time.minute);
      },

      syncTaskReminder: async (task) => {
        const { permissionGranted, dueRemindersEnabled } = get();
        if (!permissionGranted || !dueRemindersEnabled) return;

        await notifications.scheduleTaskDueReminder(task);
      },

      cancelTaskReminder: async (taskId) => {
        await notifications.cancelTaskDueReminder(taskId);
      },
    }),
    {
      name: StorageKeys.NOTIFICATION_STORE,
      storage: createJSONStorage(() => zustandMMKVStorage),
      // Permission status is re-derived on each launch via `initialize`.
      partialize: (state) => ({
        dueRemindersEnabled: state.dueRemindersEnabled,
        dailyReminderEnabled: state.dailyReminderEnabled,
        dailyReminderTime: state.dailyReminderTime,
      }),
    },
  ),
);
