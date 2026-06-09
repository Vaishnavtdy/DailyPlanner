import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Checkbox, Surface, Text } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { Task } from '../../types';
import { formatFriendlyDate, isOverdue } from '../../utils/date';
import { PriorityBadge } from './PriorityBadge';

interface TaskCardProps {
  task: Task;
  onToggleComplete: (id: string, completed: boolean) => void;
  onPress?: (task: Task) => void;
}

/**
 * Compact task summary used in lists (Dashboard "Today" section, Tasks screen).
 * Tapping the checkbox toggles completion; tapping the card opens details.
 */
export function TaskCard({ task, onToggleComplete, onPress }: TaskCardProps) {
  const theme = useAppTheme();
  const overdue = !task.completed && !!task.dueDate && isOverdue(task.dueDate);

  return (
    <Surface
      style={[
        styles.card,
        {
          backgroundColor: theme.custom.card,
          borderRadius: theme.radius.md,
          padding: theme.spacing.sm,
        },
      ]}
      elevation={1}
    >
      <Pressable
        onPress={() => onPress?.(task)}
        accessibilityRole="button"
        accessibilityLabel={`Task: ${task.title}`}
        style={styles.row}
      >
        <Checkbox.Android
          status={task.completed ? 'checked' : 'unchecked'}
          onPress={() => onToggleComplete(task.id, !task.completed)}
          color={theme.colors.primary}
        />
        <View style={styles.content}>
          <Text
            numberOfLines={1}
            style={[
              theme.typography.bodyLarge,
              {
                color: task.completed ? theme.custom.textDisabled : theme.custom.textPrimary,
              },
              task.completed && styles.completedTitle,
            ]}
          >
            {task.title}
          </Text>
          {!!task.description && (
            <Text
              numberOfLines={1}
              style={[
                theme.typography.bodySmall,
                styles.description,
                { color: theme.custom.textSecondary },
              ]}
            >
              {task.description}
            </Text>
          )}
          <View style={styles.metaRow}>
            <View style={styles.leftMeta}>
              <PriorityBadge priority={task.priority} />
              {!!task.category && (
                <Text
                  style={[theme.typography.labelSmall, { color: theme.custom.textSecondary }]}
                >
                  {task.category.charAt(0).toUpperCase() + task.category.slice(1)}
                </Text>
              )}
            </View>
            {task.dueDate && (
              <Text
                style={[
                  theme.typography.labelSmall,
                  {
                    color: overdue ? theme.colors.error : theme.custom.textSecondary,
                  },
                ]}
              >
                {overdue ? 'Overdue · ' : ''}
                {formatFriendlyDate(task.dueDate)}
              </Text>
            )}
          </View>
        </View>
      </Pressable>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    gap: 4,
  },
  description: {
    marginTop: -2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  leftMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
  },
});
