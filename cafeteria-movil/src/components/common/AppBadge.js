import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

const VARIANT_MAP = {
  primary: { bg: colors.primarySurface, text: colors.primary },
  secondary: { bg: colors.secondary + '30', text: colors.primaryDark },
  success: { bg: colors.success + '18', text: colors.success },
  error: { bg: colors.error + '18', text: colors.error },
  warning: { bg: colors.warning + '18', text: colors.warning },
  info: { bg: colors.info + '18', text: colors.info },
};

const SIZE_MAP = {
  sm: { px: spacing.xs + 2, py: 2, fontSize: 10 },
  md: { px: spacing.sm + 2, py: 4, fontSize: 12 },
};

export default function AppBadge({ label, variant = 'primary', size = 'md', style }) {
  const v = VARIANT_MAP[variant] ?? VARIANT_MAP.primary;
  const s = SIZE_MAP[size] ?? SIZE_MAP.md;

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: v.bg,
          paddingHorizontal: s.px,
          paddingVertical: s.py,
        },
        style,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: v.text }]} />
      <AppText
        variant="caption"
        color={v.text}
        style={{ fontSize: s.fontSize, fontWeight: '700' }}
      >
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: borderRadius.round,
    alignSelf: 'flex-start',
    gap: 4,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});
