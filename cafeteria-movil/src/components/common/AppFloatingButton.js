import React from 'react';
import { TouchableOpacity, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

export default function AppFloatingButton({
  onPress,
  label,
  position = 'bottom-right',
  style,
}) {
  const posStyle = POSITION_STYLES[position] ?? POSITION_STYLES['bottom-right'];

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.85}
      accessibilityRole="button"
      style={[styles.base, posStyle, style]}
    >
      <AppText variant="button" color={colors.textInverse} style={styles.label}>
        {label ?? '+'}
      </AppText>
    </TouchableOpacity>
  );
}

const POSITION_STYLES = {
  'bottom-right': { bottom: spacing.xl, right: spacing.lg },
  'bottom-left':  { bottom: spacing.xl, left: spacing.lg },
  'bottom-center':{ bottom: spacing.xl, alignSelf: 'center' },
};

const styles = StyleSheet.create({
  base: {
    position: 'absolute',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.round,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.lg,
  },
  label: {
    fontWeight: '700',
  },
});
