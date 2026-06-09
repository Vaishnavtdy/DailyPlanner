/**
 * Daily Planner
 * Root component: wires up gesture handling, safe-area, theming
 * (light/dark, driven by user preference + system setting), navigation,
 * the Supabase-backed auth/task stores, and local notification setup.
 *
 * @format
 */

import {
  DefaultTheme as NavigationLightTheme,
  NavigationContainer,
  type Theme as NavigationTheme,
} from '@react-navigation/native';
import React, { useEffect, useMemo } from 'react';
import { StatusBar, StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { PaperProvider } from 'react-native-paper';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { RootNavigator } from './src/navigation';
import { darkTheme, lightTheme, type AppTheme } from './src/theme';
import { useNotificationStore } from './src/store/notificationStore';
import { useThemeStore } from './src/store/themeStore';

function buildNavigationTheme(appTheme: AppTheme): NavigationTheme {
  return {
    ...NavigationLightTheme,
    dark: appTheme.dark,
    colors: {
      ...NavigationLightTheme.colors,
      primary: appTheme.colors.primary,
      background: appTheme.colors.background,
      card: appTheme.custom.card,
      text: appTheme.custom.textPrimary,
      border: appTheme.custom.border,
      notification: appTheme.colors.error,
    },
    fonts: NavigationLightTheme.fonts,
  };
}

function App() {
  const systemScheme = useColorScheme();
  const preference = useThemeStore((state) => state.preference);
  const initializeNotifications = useNotificationStore((state) => state.initialize);

  useEffect(() => {
    initializeNotifications();
  }, [initializeNotifications]);

  const isDarkMode = preference === 'system' ? systemScheme === 'dark' : preference === 'dark';

  const appTheme = isDarkMode ? darkTheme : lightTheme;
  const navigationTheme = useMemo(() => buildNavigationTheme(appTheme), [appTheme]);

  return (
    <GestureHandlerRootView style={styles.flex}>
      <SafeAreaProvider>
        <PaperProvider theme={appTheme}>
          <StatusBar
            barStyle={isDarkMode ? 'light-content' : 'dark-content'}
            backgroundColor={appTheme.colors.background}
          />
          <NavigationContainer theme={navigationTheme}>
            <RootNavigator />
          </NavigationContainer>
        </PaperProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
});

export default App;
