import React from 'react';
import { View, ScrollView, StyleSheet } from 'react-native';
import { spacing } from '../../theme/spacing';

// contenedor para grillas de tarjetas
export default function CardContainer({
  children,
  columns = 1,
  horizontal = false,
  gap = spacing.md,
  style,
}) {
  if (horizontal) {
    return (
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.horizontalContent, { gap }, style]}
      >
        {children}
      </ScrollView>
    );
  }

  if (columns > 1) {
    const childArray = React.Children.toArray(children);
    return (
      <View style={[styles.grid, { gap }, style]}>
        {childArray.map((child, i) => (
          <View key={i} style={[styles.gridItem, { width: `${100 / columns}%` }]}>
            {child}
          </View>
        ))}
      </View>
    );
  }

  return (
    <View style={[styles.list, { gap }, style]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    flexDirection: 'column',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  gridItem: {
    flexShrink: 1,
  },
  horizontalContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: spacing.md,
  },
});
