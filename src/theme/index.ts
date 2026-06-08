import { MD3DarkTheme, MD3LightTheme, type MD3Theme } from 'react-native-paper';
import { darkColors, lightColors } from './colors';
import { radius } from './radius';
import { spacing } from './spacing';
import { typography } from './typography';

/**
 * Extra design tokens that React Native Paper doesn't model natively
 * (spacing scale, radius scale, semantic status/priority colors).
 * These ride alongside the MD3 theme so every screen can pull everything
 * it needs from a single `useAppTheme()` call.
 */
export interface AppThemeExtension {
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  custom: {
    success: string;
    warning: string;
    info: string;
    card: string;
    border: string;
    textPrimary: string;
    textSecondary: string;
    textDisabled: string;
    placeholder: string;
    priorityLow: string;
    priorityMedium: string;
    priorityHigh: string;
  };
}

export type AppTheme = MD3Theme & AppThemeExtension;

const sharedExtension = { spacing, radius, typography };

export const lightTheme: AppTheme = {
  ...MD3LightTheme,
  dark: false,
  roundness: radius.md,
  colors: {
    ...MD3LightTheme.colors,
    primary: lightColors.primary,
    onPrimary: lightColors.onPrimary,
    primaryContainer: lightColors.primaryContainer,
    onPrimaryContainer: lightColors.onPrimaryContainer,
    secondary: lightColors.secondary,
    onSecondary: lightColors.onSecondary,
    secondaryContainer: lightColors.secondaryContainer,
    onSecondaryContainer: lightColors.onSecondaryContainer,
    tertiary: lightColors.tertiary,
    onTertiary: lightColors.onTertiary,
    background: lightColors.background,
    onBackground: lightColors.onBackground,
    surface: lightColors.surface,
    onSurface: lightColors.onSurface,
    surfaceVariant: lightColors.surfaceVariant,
    onSurfaceVariant: lightColors.onSurfaceVariant,
    outline: lightColors.outline,
    outlineVariant: lightColors.outlineVariant,
    error: lightColors.error,
    onError: lightColors.onError,
    errorContainer: lightColors.errorContainer,
    onErrorContainer: lightColors.onErrorContainer,
    shadow: lightColors.shadow,
    backdrop: lightColors.backdrop,
  },
  ...sharedExtension,
  custom: {
    success: lightColors.success,
    warning: lightColors.warning,
    info: lightColors.info,
    card: lightColors.card,
    border: lightColors.border,
    textPrimary: lightColors.textPrimary,
    textSecondary: lightColors.textSecondary,
    textDisabled: lightColors.textDisabled,
    placeholder: lightColors.placeholder,
    priorityLow: lightColors.priorityLow,
    priorityMedium: lightColors.priorityMedium,
    priorityHigh: lightColors.priorityHigh,
  },
};

export const darkTheme: AppTheme = {
  ...MD3DarkTheme,
  dark: true,
  roundness: radius.md,
  colors: {
    ...MD3DarkTheme.colors,
    primary: darkColors.primary,
    onPrimary: darkColors.onPrimary,
    primaryContainer: darkColors.primaryContainer,
    onPrimaryContainer: darkColors.onPrimaryContainer,
    secondary: darkColors.secondary,
    onSecondary: darkColors.onSecondary,
    secondaryContainer: darkColors.secondaryContainer,
    onSecondaryContainer: darkColors.onSecondaryContainer,
    tertiary: darkColors.tertiary,
    onTertiary: darkColors.onTertiary,
    background: darkColors.background,
    onBackground: darkColors.onBackground,
    surface: darkColors.surface,
    onSurface: darkColors.onSurface,
    surfaceVariant: darkColors.surfaceVariant,
    onSurfaceVariant: darkColors.onSurfaceVariant,
    outline: darkColors.outline,
    outlineVariant: darkColors.outlineVariant,
    error: darkColors.error,
    onError: darkColors.onError,
    errorContainer: darkColors.errorContainer,
    onErrorContainer: darkColors.onErrorContainer,
    shadow: darkColors.shadow,
    backdrop: darkColors.backdrop,
  },
  ...sharedExtension,
  custom: {
    success: darkColors.success,
    warning: darkColors.warning,
    info: darkColors.info,
    card: darkColors.card,
    border: darkColors.border,
    textPrimary: darkColors.textPrimary,
    textSecondary: darkColors.textSecondary,
    textDisabled: darkColors.textDisabled,
    placeholder: darkColors.placeholder,
    priorityLow: darkColors.priorityLow,
    priorityMedium: darkColors.priorityMedium,
    priorityHigh: darkColors.priorityHigh,
  },
};

export * from './colors';
export * from './radius';
export * from './spacing';
export * from './typography';
