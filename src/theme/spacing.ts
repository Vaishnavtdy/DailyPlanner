/**
 * 4px-based spacing scale. Use these tokens instead of hard-coded numbers
 * so paddings/margins stay consistent across the app.
 */
export const spacing = {
  none: 0,
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
};

export type SpacingToken = keyof typeof spacing;
