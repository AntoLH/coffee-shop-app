import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from './AppText';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export default function AppDivider({
  direction = 'horizontal',
  thickness = 1,
  color = colors.divider,
  label,
  style,
}) {
  if (direction === 'vertical') {
    return (
      <View
        style={[{ width: thickness, backgroundColor: color, alignSelf: 'stretch' }, style]}
      />
    );
  }

  if (label) {
    return (
      <View style={[styles.row, style]}>
        <View style={[styles.line, { height: thickness, backgroundColor: color }]} />
        <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
          {label}
        </AppText>
        <View style={[styles.line, { height: thickness, backgroundColor: color }]} />
      </View>
    );
  }

  return (
    <View style={[{ height: thickness, backgroundColor: color }, style]} />
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  line: {
    flex: 1,
  },
  label: {
    marginHorizontal: spacing.sm,
  },
});
