import React from 'react';
import { View, StyleSheet } from 'react-native';
import { spacing } from '../../theme/spacing';

// padding estandar de pagina
export default function PageContainer({ children, padded = true, style }) {
  return (
    <View style={[styles.container, !padded && styles.noPad, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  noPad: {
    padding: 0,
  },
});
