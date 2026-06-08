/**
 * Centralized color palette for Daily Planner.
 * Each palette mirrors Material Design 3 role tokens so it can be spread
 * directly into a React Native Paper theme.
 */

export const palette = {
  primary: '#4F6BFE',
  primaryDark: '#3950D6',
  secondary: '#00BFA6',
  tertiary: '#FF8A65',

  success: '#2ECC71',
  warning: '#F4B400',
  danger: '#EB5757',
  info: '#2D9CDB',

  priorityLow: '#2ECC71',
  priorityMedium: '#F4B400',
  priorityHigh: '#EB5757',

  white: '#FFFFFF',
  black: '#000000',

  gray50: '#F8F9FB',
  gray100: '#EEF1F6',
  gray200: '#DFE3EA',
  gray300: '#C3C9D4',
  gray400: '#9AA2B1',
  gray500: '#6B7280',
  gray600: '#4B5563',
  gray700: '#374151',
  gray800: '#1F2937',
  gray900: '#111827',
};

export const lightColors = {
  primary: palette.primary,
  onPrimary: palette.white,
  primaryContainer: '#DDE3FF',
  onPrimaryContainer: palette.primaryDark,

  secondary: palette.secondary,
  onSecondary: palette.white,
  secondaryContainer: '#C8F5EE',
  onSecondaryContainer: '#004239',

  tertiary: palette.tertiary,
  onTertiary: palette.white,

  background: palette.gray50,
  onBackground: palette.gray900,

  surface: palette.white,
  onSurface: palette.gray900,
  surfaceVariant: palette.gray100,
  onSurfaceVariant: palette.gray600,

  outline: palette.gray300,
  outlineVariant: palette.gray200,

  error: palette.danger,
  onError: palette.white,
  errorContainer: '#FBE2E1',
  onErrorContainer: '#5F1412',

  success: palette.success,
  warning: palette.warning,
  info: palette.info,

  card: palette.white,
  border: palette.gray200,
  textPrimary: palette.gray900,
  textSecondary: palette.gray500,
  textDisabled: palette.gray400,
  placeholder: palette.gray400,

  priorityLow: palette.priorityLow,
  priorityMedium: palette.priorityMedium,
  priorityHigh: palette.priorityHigh,

  shadow: palette.black,
  backdrop: 'rgba(17, 24, 39, 0.4)',
};

export const darkColors = {
  primary: '#A8B6FF',
  onPrimary: '#1A2470',
  primaryContainer: palette.primaryDark,
  onPrimaryContainer: '#DDE3FF',

  secondary: '#7FE3D3',
  onSecondary: '#00382F',
  secondaryContainer: '#005044',
  onSecondaryContainer: '#C8F5EE',

  tertiary: palette.tertiary,
  onTertiary: '#4A2110',

  background: palette.gray900,
  onBackground: palette.gray100,

  surface: palette.gray800,
  onSurface: palette.gray100,
  surfaceVariant: palette.gray700,
  onSurfaceVariant: palette.gray300,

  outline: palette.gray600,
  outlineVariant: palette.gray700,

  error: '#FFB4AB',
  onError: '#690005',
  errorContainer: '#93000A',
  onErrorContainer: '#FFDAD6',

  success: palette.success,
  warning: palette.warning,
  info: palette.info,

  card: palette.gray800,
  border: palette.gray700,
  textPrimary: palette.gray100,
  textSecondary: palette.gray400,
  textDisabled: palette.gray600,
  placeholder: palette.gray500,

  priorityLow: palette.priorityLow,
  priorityMedium: palette.priorityMedium,
  priorityHigh: palette.priorityHigh,

  shadow: palette.black,
  backdrop: 'rgba(0, 0, 0, 0.6)',
};

export type AppColors = typeof lightColors;
