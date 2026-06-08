import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Text } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';
import type { Priority } from '../../types';

interface PriorityBadgeProps {
  priority: Priority;
}

const PRIORITY_LABEL: Record<Priority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

export function PriorityBadge({ priority }: PriorityBadgeProps) {
  const theme = useAppTheme();
  const color =
    priority === 'high'
      ? theme.custom.priorityHigh
      : priority === 'medium'
      ? theme.custom.priorityMedium
      : theme.custom.priorityLow;

  return (
    <View
      style={[
        styles.badge,
        {
          backgroundColor: `${color}1A`, // ~10% opacity tint of the priority color
          borderRadius: theme.radius.full,
          paddingHorizontal: theme.spacing.sm,
        },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <Text style={[theme.typography.labelSmall, { color }]}>{PRIORITY_LABEL[priority]}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 4,
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
