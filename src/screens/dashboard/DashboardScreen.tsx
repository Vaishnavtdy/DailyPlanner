import React, { useEffect } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { EmptyState, LoadingSpinner, ProgressSummaryCard, StatCard } from '../../components/common';
import { TaskCard } from '../../components/task';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useOverdueTasks, useTaskStats, useTodaysTasks } from '../../hooks/useTaskStats';
import { useAuthStore } from '../../store/authStore';
import { useTaskStore } from '../../store/taskStore';

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getCompletionCaption(completed: number, total: number): string {
  if (total === 0) return 'No tasks yet — add one to get started.';
  return `${completed} of ${total} task${total === 1 ? '' : 's'} done`;
}

function getProductivityCaption(score: number): string {
  if (score >= 80) return 'Excellent pace — keep it up!';
  if (score >= 60) return 'Good pace today';
  if (score >= 40) return 'Steady — a few more to go';
  return 'Falling behind — tackle overdue tasks first';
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
  const overdueTasks = useOverdueTasks();

  useEffect(() => {
    if (user) fetchTasks(user.id);
  }, [user, fetchTasks]);

  const firstName = user?.fullName?.split(' ')[0] ?? 'there';

  if (isLoading && tasks.length === 0) {
    return <LoadingSpinner fullScreen message="Loading your dashboard..." />;
  }

  // SafeAreaView with edges={['top']} constrains the ScrollView viewport to
  // begin below the status bar. The tab navigator already handles the bottom
  // edge, so we only claim the top here to avoid double-padding.
  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: theme.colors.background }]}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { padding: theme.spacing.md, paddingTop: 20 }]}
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

        <View style={[styles.statsRow, styles.section]}>
          <ProgressSummaryCard
            label="Completion"
            value={stats.completionPercentage}
            icon="chart-donut"
            accentColor={theme.custom.success}
            caption={getCompletionCaption(stats.completed, stats.total)}
          />
          <ProgressSummaryCard
            label="Productivity score"
            value={stats.productivityScore}
            icon="lightning-bolt-outline"
            accentColor={theme.colors.primary}
            caption={getProductivityCaption(stats.productivityScore)}
          />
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

        <View style={styles.section}>
          <Text style={[theme.typography.headingSmall, { color: theme.custom.textPrimary }]}>
            Overdue
          </Text>

          {overdueTasks.length === 0 ? (
            <EmptyState
              icon="check-decagram-outline"
              title="Nothing overdue"
              description="You're all caught up — no missed deadlines."
            />
          ) : (
            <View style={styles.taskList}>
              {overdueTasks.map((task) => (
                <TaskCard key={task.id} task={task} onToggleComplete={toggleComplete} />
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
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
