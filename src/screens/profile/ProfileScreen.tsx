import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar, Divider, List, SegmentedButtons, Switch, Text } from 'react-native-paper';
import { CustomButton, ScreenContainer } from '../../components/common';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useAuthStore } from '../../store/authStore';
import { type ReminderTime, useNotificationStore } from '../../store/notificationStore';
import { useTaskStore } from '../../store/taskStore';
import { useThemeStore, type ThemePreference } from '../../store/themeStore';

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: string }[] = [
  { value: 'light', label: 'Light', icon: 'white-balance-sunny' },
  { value: 'dark', label: 'Dark', icon: 'weather-night' },
  { value: 'system', label: 'System', icon: 'theme-light-dark' },
];

const DAILY_REMINDER_TIME_OPTIONS: { value: string; label: string; time: ReminderTime }[] = [
  { value: 'morning', label: 'Morning · 8 AM', time: { hour: 8, minute: 0 } },
  { value: 'midday', label: 'Midday · 12 PM', time: { hour: 12, minute: 0 } },
  { value: 'evening', label: 'Evening · 6 PM', time: { hour: 18, minute: 0 } },
];

function reminderTimeOptionValue(time: ReminderTime): string {
  const match = DAILY_REMINDER_TIME_OPTIONS.find(
    (option) => option.time.hour === time.hour && option.time.minute === time.minute,
  );
  return match?.value ?? DAILY_REMINDER_TIME_OPTIONS[0].value;
}

function getInitials(name: string | null, email: string): string {
  if (name && name.trim()) {
    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join('');
  }
  return email[0]?.toUpperCase() ?? '?';
}

export function ProfileScreen() {
  const theme = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const tasks = useTaskStore((state) => state.tasks);
  const resetTasks = useTaskStore((state) => state.reset);
  const preference = useThemeStore((state) => state.preference);
  const setPreference = useThemeStore((state) => state.setPreference);

  const permissionGranted = useNotificationStore((state) => state.permissionGranted);
  const dueRemindersEnabled = useNotificationStore((state) => state.dueRemindersEnabled);
  const setDueRemindersEnabled = useNotificationStore((state) => state.setDueRemindersEnabled);
  const dailyReminderEnabled = useNotificationStore((state) => state.dailyReminderEnabled);
  const setDailyReminderEnabled = useNotificationStore((state) => state.setDailyReminderEnabled);
  const dailyReminderTime = useNotificationStore((state) => state.dailyReminderTime);
  const setDailyReminderTime = useNotificationStore((state) => state.setDailyReminderTime);

  const handleLogout = async () => {
    await logout();
    resetTasks();
  };

  if (!user) return null;

  return (
    <ScreenContainer scrollable>
      <View style={styles.header}>
        <Avatar.Text
          size={72}
          label={getInitials(user.fullName, user.email)}
          style={{ backgroundColor: theme.colors.primary }}
          color={theme.colors.onPrimary}
        />
        <Text
          style={[theme.typography.headingMedium, styles.name, { color: theme.custom.textPrimary }]}
        >
          {user.fullName ?? 'Daily Planner user'}
        </Text>
        <Text style={[theme.typography.bodyMedium, { color: theme.custom.textSecondary }]}>
          {user.email}
        </Text>
      </View>

      <Divider style={styles.divider} />

      <List.Section>
        <List.Subheader
          style={[theme.typography.labelLarge, { color: theme.custom.textSecondary }]}
        >
          Appearance
        </List.Subheader>
        {THEME_OPTIONS.map((option) => (
          <List.Item
            key={option.value}
            title={option.label}
            titleStyle={[theme.typography.bodyLarge, { color: theme.custom.textPrimary }]}
            left={(props) => (
              <List.Icon {...props} icon={option.icon} color={theme.custom.textSecondary} />
            )}
            right={(props) =>
              preference === option.value ? (
                <List.Icon {...props} icon="check" color={theme.colors.primary} />
              ) : null
            }
            onPress={() => setPreference(option.value)}
          />
        ))}
      </List.Section>

      <Divider style={styles.divider} />

      <List.Section>
        <List.Subheader
          style={[theme.typography.labelLarge, { color: theme.custom.textSecondary }]}
        >
          Notifications
        </List.Subheader>
        {!permissionGranted && (
          <Text
            style={[
              theme.typography.bodySmall,
              styles.notificationHint,
              { color: theme.custom.textSecondary },
            ]}
          >
            Notifications are turned off for Daily Planner in your device settings — enable them
            to receive these reminders.
          </Text>
        )}
        <List.Item
          title="Due date reminders"
          description="Get notified the moment a task is due"
          titleStyle={[theme.typography.bodyLarge, { color: theme.custom.textPrimary }]}
          descriptionStyle={[theme.typography.bodySmall, { color: theme.custom.textSecondary }]}
          left={(props) => (
            <List.Icon {...props} icon="calendar-clock-outline" color={theme.custom.textSecondary} />
          )}
          right={() => (
            <Switch
              value={dueRemindersEnabled}
              onValueChange={(enabled) => setDueRemindersEnabled(enabled, tasks)}
              color={theme.colors.primary}
            />
          )}
        />
        <List.Item
          title="Daily reminder"
          description="A recurring nudge to review today's plan"
          titleStyle={[theme.typography.bodyLarge, { color: theme.custom.textPrimary }]}
          descriptionStyle={[theme.typography.bodySmall, { color: theme.custom.textSecondary }]}
          left={(props) => (
            <List.Icon {...props} icon="bell-ring-outline" color={theme.custom.textSecondary} />
          )}
          right={() => (
            <Switch
              value={dailyReminderEnabled}
              onValueChange={setDailyReminderEnabled}
              color={theme.colors.primary}
            />
          )}
        />
        {dailyReminderEnabled && (
          <SegmentedButtons
            value={reminderTimeOptionValue(dailyReminderTime)}
            onValueChange={(value) => {
              const option = DAILY_REMINDER_TIME_OPTIONS.find((item) => item.value === value);
              if (option) setDailyReminderTime(option.time);
            }}
            buttons={DAILY_REMINDER_TIME_OPTIONS}
            style={styles.reminderTimeSelector}
          />
        )}
      </List.Section>

      <Divider style={styles.divider} />

      <List.Section>
        <List.Subheader
          style={[theme.typography.labelLarge, { color: theme.custom.textSecondary }]}
        >
          Account
        </List.Subheader>
        <List.Item
          title="Member since"
          titleStyle={[theme.typography.bodyLarge, { color: theme.custom.textPrimary }]}
          description={new Date(user.createdAt).toLocaleDateString()}
          descriptionStyle={[theme.typography.bodySmall, { color: theme.custom.textSecondary }]}
          left={(props) => (
            <List.Icon
              {...props}
              icon="calendar-account-outline"
              color={theme.custom.textSecondary}
            />
          )}
        />
      </List.Section>

      <CustomButton
        label="Sign out"
        variant="outline"
        onPress={handleLogout}
        style={styles.logoutButton}
        testID="profile-logout-button"
      />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    paddingVertical: 24,
    gap: 4,
  },
  name: {
    marginTop: 12,
  },
  divider: {
    marginVertical: 8,
  },
  notificationHint: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  reminderTimeSelector: {
    marginHorizontal: 16,
    marginTop: 4,
    marginBottom: 8,
  },
  logoutButton: {
    marginTop: 16,
    marginBottom: 32,
  },
});
