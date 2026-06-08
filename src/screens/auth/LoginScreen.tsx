import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { CustomButton, CustomInput, ScreenContainer } from '../../components/common';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useAuthStore } from '../../store/authStore';
import type { AuthStackParamList } from '../../types';
import { validateLoginForm, type LoginFormErrors } from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const theme = useAppTheme();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.status === 'loading');
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginFormErrors>({});

  const handleSubmit = () => {
    const validationErrors = validateLoginForm(email, password);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    clearError();
    login({ email: email.trim(), password });
  };

  return (
    <ScreenContainer scrollable avoidKeyboard contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View
          style={[
            styles.logoWrapper,
            { backgroundColor: theme.colors.primaryContainer, borderRadius: theme.radius.full },
          ]}
        >
          <Icon source="calendar-check-outline" size={36} color={theme.colors.onPrimaryContainer} />
        </View>
        <Text style={[theme.typography.headingLarge, { color: theme.custom.textPrimary }]}>
          Welcome back
        </Text>
        <Text
          style={[
            theme.typography.bodyMedium,
            styles.subtitle,
            { color: theme.custom.textSecondary },
          ]}
        >
          Sign in to keep your day on track
        </Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          icon="email-outline"
          error={errors.email}
          testID="login-email-input"
        />
        <CustomInput
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          icon="lock-outline"
          error={errors.password}
          testID="login-password-input"
        />

        {!!authError && (
          <Text
            style={[theme.typography.bodySmall, styles.formError, { color: theme.colors.error }]}
          >
            {authError}
          </Text>
        )}

        <CustomButton
          label="Sign In"
          onPress={handleSubmit}
          loading={isLoading}
          style={styles.submitButton}
          testID="login-submit-button"
        />
      </View>

      <View style={styles.footer}>
        <Text style={[theme.typography.bodyMedium, { color: theme.custom.textSecondary }]}>
          Don&apos;t have an account?
        </Text>
        <CustomButton
          label="Create one"
          variant="text"
          fullWidth={false}
          onPress={() => navigation.navigate('Register')}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  content: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  header: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logoWrapper: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  subtitle: {
    marginTop: 4,
    textAlign: 'center',
  },
  form: {
    gap: 4,
  },
  formError: {
    marginTop: 4,
  },
  submitButton: {
    marginTop: 12,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 24,
  },
});
