import React from 'react';
import { View, StyleSheet, useWindowDimensions } from 'react-native';

const DEFAULT_BREAKPOINTS = { tablet: 768, desktop: 1024 };

// da info de breakpoint a los hijos (children puede ser funcion)
export default function ResponsiveContainer({
  children,
  breakpoints = DEFAULT_BREAKPOINTS,
  style,
}) {
  const { width } = useWindowDimensions();
  const bp = { ...DEFAULT_BREAKPOINTS, ...breakpoints };

  const isMobile = width < bp.tablet;
  const isTablet = width >= bp.tablet && width < bp.desktop;
  const isDesktop = width >= bp.desktop;

  const rendered =
    typeof children === 'function'
      ? children({ isMobile, isTablet, isDesktop })
      : children;

  return <View style={[styles.container, style]}>{rendered}</View>;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
