import React from 'react';
import { View, TextInput, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

export default function AppInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  disabled = false,
  multiline = false,
  numberOfLines = 1,
  maxLength,
  keyboardType,
  autoCapitalize = 'sentences',
  autoFocus = false,
  secureTextEntry = false,
  returnKeyType,
  onSubmitEditing,
  style,
  inputStyle,
}) {
  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <AppText variant="label" color={error ? colors.error : colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
      )}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textDisabled}
        editable={!disabled}
        multiline={multiline}
        numberOfLines={multiline ? numberOfLines : 1}
        maxLength={maxLength}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        autoFocus={autoFocus}
        secureTextEntry={secureTextEntry}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        style={[
          styles.input,
          multiline && styles.multiline,
          error && styles.inputError,
          disabled && styles.disabled,
          inputStyle,
        ]}
      />
      {(error || helperText) && (
        <AppText variant="caption" color={error ? colors.error : colors.textSecondary} style={styles.helper}>
          {error ?? helperText}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  label: {
    marginBottom: spacing.xs,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: spacing.sm,
  },
  inputError: {
    borderColor: colors.error,
  },
  disabled: {
    opacity: 0.55,
  },
  helper: {
    marginTop: spacing.xs,
  },
});
