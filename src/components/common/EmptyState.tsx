import React from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';
import { CustomButton } from './CustomButton';

interface EmptyStateProps {
  icon?: string;
  title: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}

/**
 * Generic "nothing here yet" placeholder — used for empty task lists,
 * empty search results, etc. Action button is optional.
 */
export function EmptyState({
  icon = 'clipboard-text-outline',
  title,
  description,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const theme = useAppTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconWrapper,
          {
            backgroundColor: theme.colors.primaryContainer,
            borderRadius: theme.radius.full,
          },
        ]}
      >
        <Icon source={icon} size={36} color={theme.colors.onPrimaryContainer} />
      </View>
      <Text
        style={[theme.typography.headingSmall, styles.title, { color: theme.custom.textPrimary }]}
      >
        {title}
      </Text>
      {!!description && (
        <Text
          style={[
            theme.typography.bodyMedium,
            styles.description,
            { color: theme.custom.textSecondary },
          ]}
        >
          {description}
        </Text>
      )}
      {!!actionLabel && !!onAction && (
        <CustomButton
          label={actionLabel}
          onPress={onAction}
          variant="primary"
          fullWidth={false}
          style={styles.action}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
    paddingHorizontal: 24,
  },
  iconWrapper: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  title: {
    textAlign: 'center',
  },
  description: {
    textAlign: 'center',
    marginTop: 4,
  },
  action: {
    marginTop: 20,
    minWidth: 160,
  },
});
