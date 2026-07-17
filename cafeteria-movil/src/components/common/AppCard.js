import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const PADDING_MAP = { none: 0, sm: spacing.sm, md: spacing.md, lg: spacing.lg };
const RADIUS_MAP = { sm: borderRadius.sm, md: borderRadius.md, lg: borderRadius.lg };

export default function AppCard({
  children,
  elevated = false,
  onPress,
  padding = 'md',
  radius = 'md',
  style,
}) {
  const pad = typeof padding === 'number' ? padding : (PADDING_MAP[padding] ?? PADDING_MAP.md);
  const rad = typeof radius === 'number' ? radius : (RADIUS_MAP[radius] ?? RADIUS_MAP.md);

  const cardStyle = [
    styles.base,
    { padding: pad, borderRadius: rad },
    elevated && shadows.md,
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={cardStyle}>
        {children}
      </TouchableOpacity>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}

const styles = StyleSheet.create({
  base: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
  },
});
