import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ActivityIndicator, Text } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';

interface LoadingSpinnerProps {
  /** Render inline within content instead of taking over the whole screen. */
  fullScreen?: boolean;
  message?: string;
  size?: 'small' | 'large';
}

/**
 * Theme-aware loading indicator with an optional caption. Use `fullScreen`
 * for screen-level loading states and the default for inline/section loaders.
 */
export function LoadingSpinner({
  fullScreen = false,
  message,
  size = 'large',
}: LoadingSpinnerProps) {
  const theme = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        fullScreen && [styles.fullScreen, { backgroundColor: theme.colors.background }],
      ]}
    >
      <ActivityIndicator animating size={size} color={theme.colors.primary} />
      {!!message && (
        <Text
          style={[
            theme.typography.bodyMedium,
            styles.message,
            { color: theme.custom.textSecondary },
          ]}
        >
          {message}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
  },
  fullScreen: {
    flex: 1,
  },
  message: {
    marginTop: 12,
    textAlign: 'center',
  },
});
