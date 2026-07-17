import React from 'react';
import { View, StyleSheet } from 'react-native';

// limita el ancho de contenido en pantallas grandes
export default function ContentContainer({
  children,
  maxWidth = 720,
  centered = true,
  style,
}) {
  return (
    <View style={[styles.outer, centered && styles.centered, style]}>
      <View style={[styles.inner, { maxWidth }]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
    width: '100%',
  },
  centered: {
    alignItems: 'center',
  },
  inner: {
    flex: 1,
    width: '100%',
  },
});
