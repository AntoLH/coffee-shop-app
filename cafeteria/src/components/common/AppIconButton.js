import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { borderRadius } from '../../theme/spacing';

const SIZES = {
  sm: { container: 32, font: 14 },
  md: { container: 40, font: 18 },
  lg: { container: 48, font: 22 },
};

const VARIANTS = {
  primary: { bg: colors.primary, text: colors.textInverse },
  secondary: { bg: colors.secondary, text: colors.primaryDark },
  ghost: { bg: 'transparent', text: colors.primary },
  outline: { bg: 'transparent', text: colors.primary, border: colors.border },
};

const ICON_MAP = {
  'arrow-left':   '←',
  'menu':         '☰',
  'refresh':      '↺',
  'plus':         '+',
  'minus':        '−',
  'close':        '✕',
  'check':        '✓',
  'pencil-outline': '✎',
  'trash-can-outline': '✕',
  'logout':       '→',
};

export default function AppIconButton({
  icon,
  onPress,
  size = 'md',
  variant = 'ghost',
  disabled = false,
  color,
  accessibilityLabel,
  style,
}) {
  const s = SIZES[size] ?? SIZES.md;
  const v = VARIANTS[variant] ?? VARIANTS.ghost;
  const char = ICON_MAP[icon] ?? '•';

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={[
        styles.base,
        {
          width: s.container,
          height: s.container,
          borderRadius: s.container / 2,
          backgroundColor: v.bg,
          borderWidth: v.border ? 1 : 0,
          borderColor: v.border ?? 'transparent',
          opacity: disabled ? 0.4 : 1,
        },
        style,
      ]}
    >
      <Text style={{ fontSize: s.font, color: color ?? v.text, lineHeight: s.font + 4 }}>
        {char}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
