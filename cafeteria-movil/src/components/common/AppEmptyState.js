import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import AppButton from './AppButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export default function AppEmptyState({
  title = 'Sin resultados',
  subtitle,
  actionLabel,
  onAction,
  style,
}) {
  return (
    <View style={[styles.container, style]}>
      <AppText variant="h4" color={colors.textSecondary} align="center" style={styles.title}>
        {title}
      </AppText>
      {subtitle && (
        <AppText variant="body2" color={colors.textDisabled} align="center" style={styles.subtitle}>
          {subtitle}
        </AppText>
      )}
      {actionLabel && onAction && (
        <AppButton label={actionLabel} onPress={onAction} variant="outline" size="md" style={styles.action} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xxl,
    gap: spacing.sm,
  },
  title: {
    fontWeight: '600',
  },
  subtitle: {
    textAlign: 'center',
  },
  action: {
    marginTop: spacing.lg,
  },
});
