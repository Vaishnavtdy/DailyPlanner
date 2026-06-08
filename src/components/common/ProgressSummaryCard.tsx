import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, ProgressBar, Surface, Text } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';

interface ProgressSummaryCardProps {
  label: string;
  /** Score or percentage in the 0-100 range, rendered as both a number and a bar. */
  value: number;
  icon: string;
  /** Short supporting line, e.g. "8 of 12 tasks done" or "Great pace today". */
  caption: string;
  accentColor?: string;
}

/**
 * Half-width card pairing a big 0-100 number with a progress bar — used on
 * the dashboard for "Completion" and "Productivity score" side by side.
 */
export function ProgressSummaryCard({
  label,
  value,
  icon,
  caption,
  accentColor,
}: ProgressSummaryCardProps) {
  const theme = useAppTheme();
  const tint = accentColor ?? theme.colors.primary;

  return (
    <Surface
      style={[
        styles.card,
        {
          backgroundColor: theme.custom.card,
          borderRadius: theme.radius.md,
          padding: theme.spacing.md,
        },
      ]}
      elevation={1}
    >
      <View style={styles.headerRow}>
        <View
          style={[styles.iconChip, { backgroundColor: `${tint}1A`, borderRadius: theme.radius.sm }]}
        >
          <Icon source={icon} size={20} color={tint} />
        </View>
        <Text style={[theme.typography.labelSmall, { color: theme.custom.textSecondary }]}>
          {label}
        </Text>
      </View>

      <Text style={[theme.typography.headingLarge, { color: theme.custom.textPrimary }]}>
        {value}%
      </Text>

      <ProgressBar
        progress={value / 100}
        color={tint}
        style={[styles.bar, { backgroundColor: `${tint}1A`, borderRadius: theme.radius.full }]}
      />

      <Text style={[theme.typography.bodySmall, { color: theme.custom.textSecondary }]}>
        {caption}
      </Text>
    </Surface>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 140,
    gap: 8,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconChip: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bar: {
    height: 6,
  },
});
