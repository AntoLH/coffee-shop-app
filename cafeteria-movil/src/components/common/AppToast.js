import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const VARIANTS = {
  success: { bg: colors.success, icon: '✓' },
  error:   { bg: colors.error,   icon: '✕' },
  info:    { bg: colors.info,    icon: 'ℹ' },
};

export default function AppToast({ message, visible, variant = 'success' }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const v = VARIANTS[variant] ?? VARIANTS.success;

  useEffect(() => {
    if (visible) {
      Animated.timing(opacity, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    } else {
      Animated.timing(opacity, { toValue: 0, duration: 200, useNativeDriver: true }).start();
    }
  }, [visible]);

  if (!message) return null;

  return (
    <Animated.View style={[styles.wrap, { opacity }]} pointerEvents="none">
      <View style={[styles.toast, { backgroundColor: v.bg }]}>
        <AppText style={styles.icon}>{v.icon}</AppText>
        <AppText style={styles.msg} numberOfLines={2}>{message}</AppText>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    bottom: spacing.xl,
    left: spacing.md,
    right: spacing.md,
    alignItems: 'center',
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.lg,
    ...shadows.lg,
    maxWidth: 400,
  },
  icon: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '800',
  },
  msg: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
});
