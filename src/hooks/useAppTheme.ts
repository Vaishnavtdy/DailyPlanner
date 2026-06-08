import { useTheme } from 'react-native-paper';
import type { AppTheme } from '../theme';

/**
 * Typed wrapper around Paper's `useTheme` so screens get autocomplete for
 * our extra design tokens (`spacing`, `radius`, `typography`, `custom`)
 * alongside the standard MD3 color roles.
 */
export const useAppTheme = () => useTheme<AppTheme>();
