import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Surface, Text } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';

interface StatCardProps {
  label: string;
  value: number | string;
  icon: string;
  /** Tint used for the icon chip — defaults to the theme's primary color. */
  accentColor?: string;
}

/**
 * Small metric card for the dashboard's statistics row
 * (e.g. Total / Completed / Pending / Overdue).
 */
export function StatCard({ label, value, icon, accentColor }: StatCardProps) {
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
      <View
        style={[styles.iconChip, { backgroundColor: `${tint}1A`, borderRadius: theme.radius.sm }]}
      >
        <Icon source={icon} size={20} color={tint} />
      </View>
      <Text style={[theme.typography.headingLarge, { color: theme.custom.textPrimary }]}>
        {value}
      </Text>
      <Text style={[theme.typography.labelSmall, { color: theme.custom.textSecondary }]}>
        {label}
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
  iconChip: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
