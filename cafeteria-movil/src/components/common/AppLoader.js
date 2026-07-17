import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const SIZE_MAP = { sm: 'small', md: 'large', lg: 'large' };
const INDICATOR_SIZE = { sm: 20, md: 36, lg: 48 };

export default function AppLoader({
  visible = true,
  size = 'md',
  color = colors.primary,
  overlay = false,
  message,
  style,
}) {
  if (!visible) return null;

  const inner = (
    <View style={[styles.inner, style]}>
      <ActivityIndicator size={SIZE_MAP[size]} color={color} />
      {message && (
        <AppText variant="body2" color={colors.textSecondary} style={styles.message}>
          {message}
        </AppText>
      )}
    </View>
  );

  if (overlay) {
    return <View style={styles.overlay}>{inner}</View>;
  }

  return inner;
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 999,
  },
  inner: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.lg,
  },
  message: {
    marginTop: spacing.sm,
  },
});
