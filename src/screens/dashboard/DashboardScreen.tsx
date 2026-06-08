import React, { useEffect } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { EmptyState, LoadingSpinner, StatCard } from '../../components/common';
import { TaskCard } from '../../components/task';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useTaskStats, useTodaysTasks } from '../../hooks/useTaskStats';
import { useAuthStore } from '../../store/authStore';
import { useTaskStore } from '../../store/taskStore';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function DashboardScreen() {
  const theme = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const tasks = useTaskStore((state) => state.tasks);
  const isLoading = useTaskStore((state) => state.isLoading);
  const fetchTasks = useTaskStore((state) => state.fetchTasks);
  const toggleComplete = useTaskStore((state) => state.toggleComplete);

  const stats = useTaskStats();
  const todaysTasks = useTodaysTasks();

  useEffect(() => {
    if (user) fetchTasks(user.id);
  }, [user, fetchTasks]);

  const firstName = user?.fullName?.split(' ')[0] ?? 'there';

  if (isLoading && tasks.length === 0) {
    return <LoadingSpinner fullScreen message="Loading your dashboard..." />;
  }

  return (
    <ScrollView
      style={{ backgroundColor: theme.colors.background }}
      contentContainerStyle={[styles.content, { padding: theme.spacing.md }]}
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl
          refreshing={isLoading && tasks.length > 0}
          onRefresh={() => user && fetchTasks(user.id)}
          tintColor={theme.colors.primary}
        />
      }
    >
      <View style={styles.header}>
        <Text style={[theme.typography.bodyMedium, { color: theme.custom.textSecondary }]}>
          {getGreeting()},
        </Text>
        <Text style={[theme.typography.headingLarge, { color: theme.custom.textPrimary }]}>
          {firstName} 👋
        </Text>
      </View>

      <View style={styles.statsGrid}>
        <View style={styles.statsRow}>
          <StatCard label="Total tasks" value={stats.total} icon="format-list-bulleted" />
          <StatCard
            label="Completed"
            value={stats.completed}
            icon="check-circle-outline"
            accentColor={theme.custom.success}
          />
        </View>
        <View style={styles.statsRow}>
          <StatCard
            label="Pending"
            value={stats.pending}
            icon="clock-outline"
            accentColor={theme.custom.warning}
          />
          <StatCard
            label="Overdue"
            value={stats.overdue}
            icon="alert-circle-outline"
            accentColor={theme.colors.error}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={[theme.typography.headingSmall, { color: theme.custom.textPrimary }]}>
          Today&apos;s tasks
        </Text>

        {todaysTasks.length === 0 ? (
          <EmptyState
            icon="weather-sunny"
            title="Nothing scheduled for today"
            description="Enjoy the calm, or add a task to get ahead on tomorrow."
          />
        ) : (
          <View style={styles.taskList}>
            {todaysTasks.map((task) => (
              <TaskCard key={task.id} task={task} onToggleComplete={toggleComplete} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    paddingBottom: 32,
  },
  header: {
    marginBottom: 20,
  },
  statsGrid: {
    gap: 12,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  section: {
    marginTop: 28,
  },
  taskList: {
    marginTop: 16,
  },
});
