import React from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Button } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';

export type CustomButtonVariant = 'primary' | 'secondary' | 'outline' | 'text';

interface CustomButtonProps {
  label: string;
  onPress: () => void;
  variant?: CustomButtonVariant;
  loading?: boolean;
  disabled?: boolean;
  icon?: string;
  fullWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

type PaperButtonMode = 'contained' | 'contained-tonal' | 'outlined' | 'text';

const VARIANT_TO_PAPER_MODE: Record<CustomButtonVariant, PaperButtonMode> = {
  primary: 'contained',
  secondary: 'contained-tonal',
  outline: 'outlined',
  text: 'text',
};

/**
 * Thin wrapper around Paper's `Button` that standardizes our variant naming,
 * sizing and rounded corners so every screen renders buttons consistently.
 */
export function CustomButton({
  label,
  onPress,
  variant = 'primary',
  loading = false,
  disabled = false,
  icon,
  fullWidth = true,
  style,
  testID,
}: CustomButtonProps) {
  const theme = useAppTheme();

  return (
    <Button
      mode={VARIANT_TO_PAPER_MODE[variant]}
      onPress={onPress}
      loading={loading}
      disabled={disabled || loading}
      icon={icon}
      testID={testID}
      contentStyle={styles.content}
      style={[
        styles.button,
        { borderRadius: theme.radius.sm },
        fullWidth && styles.fullWidth,
        style,
      ]}
      labelStyle={[theme.typography.labelLarge, styles.label]}
    >
      {label}
    </Button>
  );
}

const styles = StyleSheet.create({
  button: {
    justifyContent: 'center',
  },
  content: {
    height: 48,
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  label: {
    letterSpacing: 0.2,
  },
});
