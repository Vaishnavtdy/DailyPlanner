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
import { SafeAreaView } from 'react-native-safe-area-context';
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
 * Standard screen wrapper: constrains content within the device safe area,
 * applies the theme background, and optionally provides scrolling + keyboard
 * avoidance. Screens rendered inside a bottom tab navigator should use
 * edges={['top']} on their own SafeAreaView instead; ScreenContainer targets
 * standalone/auth screens that need full-edge protection.
 */
export function ScreenContainer({
  children,
  scrollable = false,
  avoidKeyboard = false,
  style,
  contentContainerStyle,
}: ScreenContainerProps) {
  const theme = useAppTheme();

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

  // SafeAreaView constrains the scroll viewport to start below the status bar.
  // The extra paddingTop: 8 adds breathing room between the safe area edge and
  // the first piece of content, matching a premium native-app feel.
  const container = (
    <SafeAreaView
      style={[
        styles.flex,
        { backgroundColor: theme.colors.background, paddingTop: 8 },
        style,
      ]}
    >
      {content}
    </SafeAreaView>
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
