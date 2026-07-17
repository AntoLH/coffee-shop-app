import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';

export default function AppText({
  variant = 'body1',
  color,
  align,
  numberOfLines,
  style,
  children,
}) {
  return (
    <Text
      style={[
        styles.base,
        typography[variant],
        { color: color ?? colors.textPrimary },
        align && { textAlign: align },
        style,
      ]}
      numberOfLines={numberOfLines}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
