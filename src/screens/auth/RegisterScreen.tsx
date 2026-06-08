import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Icon, Text } from 'react-native-paper';
import { CustomButton, CustomInput, ScreenContainer } from '../../components/common';
import { useAppTheme } from '../../hooks/useAppTheme';
import { useAuthStore } from '../../store/authStore';
import type { AuthStackParamList } from '../../types';
import { validateRegisterForm, type RegisterFormErrors } from '../../utils/validation';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export function RegisterScreen({ navigation }: Props) {
  const theme = useAppTheme();
  const register = useAuthStore((state) => state.register);
  const isLoading = useAuthStore((state) => state.status === 'loading');
  const authError = useAuthStore((state) => state.error);
  const clearError = useAuthStore((state) => state.clearError);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState<RegisterFormErrors>({});

  const handleSubmit = () => {
    const validationErrors = validateRegisterForm(fullName, email, password, confirmPassword);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    clearError();
    register({ fullName: fullName.trim(), email: email.trim(), password });
  };

  return (
    <ScreenContainer scrollable avoidKeyboard contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View
          style={[
            styles.logoWrapper,
            { backgroundColor: theme.colors.secondaryContainer, borderRadius: theme.radius.full },
          ]}
        >
          <Icon source="account-plus-outline" size={36} color={theme.colors.onSecondaryContainer} />
        </View>
        <Text style={[theme.typography.headingLarge, { color: theme.custom.textPrimary }]}>
          Create your account
        </Text>
        <Text
          style={[
            theme.typography.bodyMedium,
            styles.subtitle,
            { color: theme.custom.textSecondary },
          ]}
        >
          Plan your days and build better habits
        </Text>
      </View>

      <View style={styles.form}>
        <CustomInput
          label="Full name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Jane Doe"
          icon="account-outline"
          error={errors.fullName}
          testID="register-name-input"
        />
        <CustomInput
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          icon="email-outline"
          error={errors.email}
          testID="register-email-input"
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
          testID="register-password-input"
        />
        <CustomInput
          label="Confirm password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          placeholder="••••••••"
          secureTextEntry
          autoCapitalize="none"
          icon="lock-check-outline"
          error={errors.confirmPassword}
          testID="register-confirm-password-input"
        />

        {!!authError && (
          <Text
            style={[theme.typography.bodySmall, styles.formError, { color: theme.colors.error }]}
          >
            {authError}
          </Text>
        )}

        <CustomButton
          label="Create account"
          onPress={handleSubmit}
          loading={isLoading}
          style={styles.submitButton}
          testID="register-submit-button"
        />
      </View>

      <View style={styles.footer}>
        <Text style={[theme.typography.bodyMedium, { color: theme.custom.textSecondary }]}>
          Already have an account?
        </Text>
        <CustomButton
          label="Sign in"
          variant="text"
          fullWidth={false}
          onPress={() => navigation.navigate('Login')}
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
    marginBottom: 24,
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
    marginTop: 20,
  },
});
