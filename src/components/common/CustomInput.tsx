import React, { useState } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { HelperText, TextInput } from 'react-native-paper';
import { useAppTheme } from '../../hooks/useAppTheme';

interface CustomInputProps {
  label: string;
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  error?: string | null;
  secureTextEntry?: boolean;
  keyboardType?: 'default' | 'email-address' | 'numeric' | 'phone-pad';
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  multiline?: boolean;
  numberOfLines?: number;
  icon?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Standardized text input: Paper outlined field + inline error helper text +
 * a built-in show/hide toggle for password fields, all theme-aware.
 */
export function CustomInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'sentences',
  multiline = false,
  numberOfLines,
  icon,
  style,
  testID,
}: CustomInputProps) {
  const theme = useAppTheme();
  const [isPasswordHidden, setIsPasswordHidden] = useState(secureTextEntry);

  const showPasswordToggle = secureTextEntry;

  return (
    <View style={[styles.container, style]}>
      <TextInput
        mode="outlined"
        label={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        error={!!error}
        secureTextEntry={showPasswordToggle ? isPasswordHidden : false}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        multiline={multiline}
        numberOfLines={numberOfLines}
        outlineStyle={{ borderRadius: theme.radius.sm }}
        left={icon ? <TextInput.Icon icon={icon} /> : undefined}
        right={
          showPasswordToggle ? (
            <TextInput.Icon
              icon={isPasswordHidden ? 'eye' : 'eye-off'}
              onPress={() => setIsPasswordHidden((prev) => !prev)}
              forceTextInputFocus={false}
            />
          ) : undefined
        }
        testID={testID}
      />
      {!!error && (
        <HelperText type="error" visible={!!error}>
          {error}
        </HelperText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
});
