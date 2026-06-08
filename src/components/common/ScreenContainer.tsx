import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../hooks/useAppTheme';

interface ScreenContainerProps {
  children: React.ReactNode;
  /** Wrap content in a ScrollView — turn off for screens with their own scroll (lists). */
  scrollable?: boolean;
  /** Avoid the keyboard pushing content up — useful for forms (auth screens). */
  avoidKeyboard?: boolean;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

/**
 * Standard screen wrapper: applies the theme background, respects safe-area
 * insets, and optionally provides scrolling + keyboard avoidance so screens
 * don't have to repeat this boilerplate.
 */
export function ScreenContainer({
  children,
  scrollable = false,
  avoidKeyboard = false,
  style,
  contentContainerStyle,
}: ScreenContainerProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();

  const content = scrollable ? (
    <ScrollView
      contentContainerStyle={[
        styles.scrollContent,
        { padding: theme.spacing.md },
        contentContainerStyle,
      ]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.flex, { padding: theme.spacing.md }, contentContainerStyle]}>
      {children}
    </View>
  );

  const container = (
    <View
      style={[
        styles.flex,
        {
          backgroundColor: theme.colors.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
        style,
      ]}
    >
      {content}
    </View>
  );

  if (!avoidKeyboard) return container;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {container}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
