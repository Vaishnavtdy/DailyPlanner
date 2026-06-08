/**
 * Lightweight date helpers. Deliberately dependency-free (no dayjs/moment)
 * since the app only needs day-level comparisons and short display strings.
 */

function startOfDay(date: Date): Date {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
}

export function isSameDay(a: string | Date, b: string | Date): boolean {
  const dateA = startOfDay(new Date(a));
  const dateB = startOfDay(new Date(b));
  return dateA.getTime() === dateB.getTime();
}

export function isToday(dateString: string): boolean {
  return isSameDay(dateString, new Date());
}

export function isOverdue(dateString: string): boolean {
  return startOfDay(new Date(dateString)).getTime() < startOfDay(new Date()).getTime();
}

const WEEKDAY_FORMATTER = new Intl.DateTimeFormat(undefined, { weekday: 'long' });
const MONTH_DAY_FORMATTER = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
});

export function formatFriendlyDate(dateString: string): string {
  const date = new Date(dateString);
  if (isToday(dateString)) return 'Today';

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (isSameDay(date, tomorrow)) return 'Tomorrow';

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameDay(date, yesterday)) return 'Yesterday';

  const withinAWeek = Math.abs(date.getTime() - Date.now()) < 6 * 24 * 60 * 60 * 1000;
  return withinAWeek ? WEEKDAY_FORMATTER.format(date) : MONTH_DAY_FORMATTER.format(date);
}

export function todayISODate(): string {
  return startOfDay(new Date()).toISOString().split('T')[0];
}
