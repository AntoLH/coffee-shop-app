import React from 'react';
import { TouchableOpacity, View, Text, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

export default function AppChip({
  label,
  selected = false,
  onPress,
  onRemove,
  variant = 'outlined',
  style,
}) {
  const isOutlined = variant === 'outlined';

  const chipStyle = [
    styles.base,
    isOutlined
      ? {
          backgroundColor: selected ? colors.primary + '15' : 'transparent',
          borderColor: selected ? colors.primary : colors.border,
        }
      : {
          backgroundColor: selected ? colors.primary : colors.background,
          borderColor: 'transparent',
        },
    style,
  ];

  const textColor = selected ? colors.primary : colors.textSecondary;

  const inner = (
    <>
      <AppText variant="caption" color={textColor} style={styles.label}>
        {label}
      </AppText>
      {onRemove && (
        <TouchableOpacity onPress={onRemove} hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}>
          <Text style={[styles.remove, { color: textColor }]}>✕</Text>
        </TouchableOpacity>
      )}
    </>
  );

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7} style={chipStyle}>
        {inner}
      </TouchableOpacity>
    );
  }

  return <View style={chipStyle}>{inner}</View>;
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: borderRadius.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  label: {
    fontWeight: '500',
  },
  remove: {
    marginLeft: 4,
    fontSize: 10,
  },
});
