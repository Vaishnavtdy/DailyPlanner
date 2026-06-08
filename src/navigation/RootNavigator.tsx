import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect } from 'react';
import { LoadingSpinner } from '../components/common';
import { useAuthStore } from '../store/authStore';
import type { RootStackParamList } from '../types';
import { AuthNavigator } from './AuthNavigator';
import { MainNavigator } from './MainNavigator';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Top-level switch between the unauthenticated (Auth) and authenticated
 * (Main) flows, driven entirely by `authStore.status`. Restores any
 * persisted Supabase session on first mount before deciding which flow
 * to show, so users aren't bounced to the login screen on every launch.
 */
export function RootNavigator() {
  const status = useAuthStore((state) => state.status);
  const restoreSession = useAuthStore((state) => state.restoreSession);

  useEffect(() => {
    restoreSession();
  }, [restoreSession]);

  if (status === 'idle' || status === 'loading') {
    return <LoadingSpinner fullScreen message="Loading your planner..." />;
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {status === 'authenticated' ? (
        <Stack.Screen name="Main" component={MainNavigator} />
      ) : (
        <Stack.Screen name="Auth" component={AuthNavigator} />
      )}
    </Stack.Navigator>
  );
}
