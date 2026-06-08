import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { Icon } from 'react-native-paper';
import { useAppTheme } from '../hooks/useAppTheme';
import { DashboardScreen } from '../screens/dashboard/DashboardScreen';
import { ProfileScreen } from '../screens/profile/ProfileScreen';
import { TasksScreen } from '../screens/tasks/TasksScreen';
import type { MainTabParamList } from '../types';

const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, string> = {
  Dashboard: 'view-dashboard-outline',
  Tasks: 'checkbox-marked-circle-outline',
  Profile: 'account-circle-outline',
};

/**
 * Authenticated flow: bottom-tab navigation across the three primary
 * sections of the app. Tab bar styling is pulled from the active theme so
 * it adapts automatically between light and dark mode.
 */
export function MainNavigator() {
  const theme = useAppTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.colors.primary,
        tabBarInactiveTintColor: theme.custom.textSecondary,
        tabBarStyle: {
          backgroundColor: theme.custom.card,
          borderTopColor: theme.custom.border,
        },
        tabBarLabelStyle: theme.typography.labelSmall,
        tabBarIcon: ({ color, size }) => (
          <Icon source={TAB_ICONS[route.name]} color={color} size={size} />
        ),
      })}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Tasks" component={TasksScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}
