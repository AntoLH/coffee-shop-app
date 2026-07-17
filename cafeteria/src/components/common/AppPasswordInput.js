import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

export default function AppPasswordInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  disabled = false,
  autoCapitalize = 'none',
  returnKeyType,
  onSubmitEditing,
  style,
}) {
  const [secure, setSecure] = useState(true);

  return (
    <View style={[styles.wrapper, style]}>
      {label && (
        <AppText variant="label" color={error ? colors.error : colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
      )}
      <View style={[styles.row, error && styles.rowError, disabled && styles.disabled]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.textDisabled}
          editable={!disabled}
          autoCapitalize={autoCapitalize}
          secureTextEntry={secure}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          style={styles.input}
        />
        <TouchableOpacity onPress={() => setSecure((v) => !v)} style={styles.toggle}>
          <AppText style={styles.toggleText}>{secure ? 'Ver' : 'Ocultar'}</AppText>
        </TouchableOpacity>
      </View>
      {error && (
        <AppText variant="caption" color={colors.error} style={styles.helper}>
          {error}
        </AppText>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {},
  label: { marginBottom: spacing.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  rowError: { borderColor: colors.error },
  disabled: { opacity: 0.55 },
  input: {
    flex: 1,
    paddingVertical: spacing.sm + 2,
    fontSize: 15,
    color: colors.textPrimary,
  },
  toggle: {
    paddingLeft: spacing.sm,
    paddingVertical: spacing.xs,
  },
  toggleText: {
    fontSize: 12,
    color: colors.primary,
    fontWeight: '600',
  },
  helper: { marginTop: spacing.xs },
});
