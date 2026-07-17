import React, { useRef } from 'react';
import { Animated, TouchableOpacity, ActivityIndicator, StyleSheet, View } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

const VARIANTS = {
  primary: { bg: colors.primary, text: colors.textInverse, border: 'transparent' },
  secondary: { bg: colors.secondary, text: colors.primaryDark, border: 'transparent' },
  outline: { bg: 'transparent', text: colors.primary, border: colors.primary },
  ghost: { bg: 'transparent', text: colors.primary, border: 'transparent' },
  danger: { bg: colors.error, text: colors.textInverse, border: 'transparent' },
};

const SIZES = {
  sm: { height: 40, paddingHorizontal: 16, iconSize: 16, textSize: 13 },
  md: { height: 48, paddingHorizontal: 24, iconSize: 20, textSize: 15 },
  lg: { height: 56, paddingHorizontal: 32, iconSize: 22, textSize: 17 },
};

const PRIMARY_SHADOW = {
  shadowColor: colors.primaryDark,
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.28,
  shadowRadius: 8,
  elevation: 4,
};

export default function AppButton({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  style,
  labelStyle,
}) {
  const scale = useRef(new Animated.Value(1)).current;
  const v = VARIANTS[variant] ?? VARIANTS.primary;
  const s = SIZES[size] ?? SIZES.md;
  const isDisabled = disabled || loading;

  const handlePressIn = () => {
    Animated.spring(scale, {
      toValue: 0.965,
      useNativeDriver: true,
      speed: 50,
      bounciness: 0,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, {
      toValue: 1,
      useNativeDriver: true,
      speed: 40,
      bounciness: 5,
    }).start();
  };

  return (
    <Animated.View
      style={[
        fullWidth ? styles.fullWidth : styles.self,
        { transform: [{ scale }] },
        style,
      ]}
    >
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={isDisabled}
        activeOpacity={0.9}
        accessibilityRole="button"
        accessibilityState={{ disabled: isDisabled }}
        style={[
          styles.base,
          {
            height: s.height,
            paddingHorizontal: s.paddingHorizontal,
            backgroundColor: v.bg,
            borderColor: v.border,
            opacity: isDisabled ? 0.5 : 1,
          },
          variant === 'primary' && !isDisabled && PRIMARY_SHADOW,
          fullWidth && styles.stretch,
        ]}
      >
        {loading ? (
          <ActivityIndicator size="small" color={v.text} />
        ) : (
          <View style={styles.content}>
            <AppText
              variant="button"
              color={v.text}
              style={[{ fontSize: s.textSize }, labelStyle]}
            >
              {label}
            </AppText>
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  self: {
    alignSelf: 'flex-start',
  },
  fullWidth: {
    alignSelf: 'stretch',
  },
  stretch: {
    alignSelf: 'stretch',
  },
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
