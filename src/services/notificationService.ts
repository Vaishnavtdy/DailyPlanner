import notifee, {
  AndroidImportance,
  AuthorizationStatus,
  RepeatFrequency,
  TriggerType,
} from '@notifee/react-native';
import type { Task } from '../types';

/**
 * Local-notification layer built on Notifee. Two kinds of reminders are
 * scheduled here:
 *  - one-shot "task due" alerts, fired at a task's due timestamp
 *  - a recurring daily nudge at a user-chosen time
 *
 * Screens/stores should go through these functions (never call `notifee`
 * directly) so notification IDs, channels and platform options stay
 * consistent in one place.
 */

const TASK_CHANNEL_ID = 'task-reminders';
const DAILY_CHANNEL_ID = 'daily-reminder';

/** Trigger notifications with this prefix belong to a specific task. */
const TASK_REMINDER_PREFIX = 'task-due-';

export const DAILY_REMINDER_ID = 'daily-reminder';

function taskReminderId(taskId: string): string {
  return `${TASK_REMINDER_PREFIX}${taskId}`;
}

let channelsReady: Promise<void> | null = null;

/** Android requires channels to exist before a notification can use them; iOS ignores this. */
function ensureChannels(): Promise<void> {
  if (!channelsReady) {
    channelsReady = notifee
      .createChannels([
        {
          id: TASK_CHANNEL_ID,
          name: 'Task reminders',
          description: 'Alerts you when a task is due',
          importance: AndroidImportance.HIGH,
        },
        {
          id: DAILY_CHANNEL_ID,
          name: 'Daily reminder',
          description: 'A daily nudge to review your plan for the day',
          importance: AndroidImportance.DEFAULT,
        },
      ])
      .then(() => undefined);
  }
  return channelsReady;
}

/**
 * Requests OS permission to show notifications (Android 13+ and iOS both
 * gate this behind a runtime prompt). Safe to call repeatedly — the OS
 * only prompts the user once and remembers their answer.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const settings = await notifee.requestPermission();
  return settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;
}

/**
 * (Re)schedules a one-shot reminder for a task's due moment, replacing any
 * existing one for the same task. Completed tasks and due moments already
 * in the past are skipped — Notifee would otherwise fire them immediately.
 */
export async function scheduleTaskDueReminder(task: Task): Promise<void> {
  await cancelTaskDueReminder(task.id);
  if (task.completed || !task.dueDate) return;

  const dueAt = new Date(task.dueDate).getTime();
  if (Number.isNaN(dueAt) || dueAt <= Date.now()) return;

  await ensureChannels();
  await notifee.createTriggerNotification(
    {
      id: taskReminderId(task.id),
      title: 'Task due',
      body: task.title,
      android: { channelId: TASK_CHANNEL_ID, pressAction: { id: 'default' } },
      ios: { categoryId: TASK_CHANNEL_ID },
    },
    { type: TriggerType.TIMESTAMP, timestamp: dueAt },
  );
}

export async function cancelTaskDueReminder(taskId: string): Promise<void> {
  await notifee.cancelTriggerNotification(taskReminderId(taskId));
}

/** Cancels every currently-scheduled task-due reminder (e.g. when the user turns the setting off). */
export async function cancelAllTaskDueReminders(): Promise<void> {
  const ids = await notifee.getTriggerNotificationIds();
  const taskReminderIds = ids.filter((id) => id.startsWith(TASK_REMINDER_PREFIX));
  if (taskReminderIds.length > 0) {
    await notifee.cancelTriggerNotifications(taskReminderIds);
  }
}

/** Re-syncs reminders for a full task list (e.g. when the user re-enables the setting). */
export async function syncAllTaskDueReminders(tasks: Task[]): Promise<void> {
  await Promise.all(tasks.map(scheduleTaskDueReminder));
}

function nextOccurrence(hour: number, minute: number): Date {
  const next = new Date();
  next.setHours(hour, minute, 0, 0);
  if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
  return next;
}

/**
 * Schedules (or reschedules in place, since the ID is fixed) a recurring
 * daily reminder at the given local time.
 */
export async function scheduleDailyReminder(hour: number, minute: number): Promise<void> {
  await ensureChannels();
  await notifee.createTriggerNotification(
    {
      id: DAILY_REMINDER_ID,
      title: 'Plan your day',
      body: "Take a look at today's tasks and stay on track.",
      android: { channelId: DAILY_CHANNEL_ID, pressAction: { id: 'default' } },
      ios: { categoryId: DAILY_CHANNEL_ID },
    },
    {
      type: TriggerType.TIMESTAMP,
      timestamp: nextOccurrence(hour, minute).getTime(),
      repeatFrequency: RepeatFrequency.DAILY,
    },
  );
}

export async function cancelDailyReminder(): Promise<void> {
  await notifee.cancelTriggerNotification(DAILY_REMINDER_ID);
}
