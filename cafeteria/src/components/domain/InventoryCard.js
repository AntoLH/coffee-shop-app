import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import AppCard from '../common/AppCard';
import AppText from '../common/AppText';
import AppBadge from '../common/AppBadge';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export default function InventoryCard({
  name,
  stock,
  unit = 'u',
  minStock,
  category,
  onPress,
  onAdjust,
  style,
}) {
  const isLow = minStock != null && stock <= minStock;
  const isEmpty = stock === 0;

  const stockVariant = isEmpty ? 'error' : isLow ? 'warning' : 'success';
  const stockLabel = isEmpty ? 'Sin stock' : isLow ? 'Stock bajo' : 'En stock';

  return (
    <AppCard elevated onPress={onPress} padding="md" style={style}>
      <View style={styles.header}>
        <View style={styles.info}>
          <AppText variant="h4" numberOfLines={1}>{name}</AppText>
          {category && (
            <AppText variant="caption" color={colors.textSecondary}>{category}</AppText>
          )}
        </View>
        {onAdjust && (
          <TouchableOpacity onPress={onAdjust} style={styles.adjustBtn}>
            <AppText style={styles.adjustText}>Ajustar</AppText>
          </TouchableOpacity>
        )}
      </View>

      <View style={styles.stockRow}>
        <View style={styles.stockValue}>
          <AppText variant="h2" color={isEmpty ? colors.error : isLow ? colors.warning : colors.textPrimary}>
            {stock}
          </AppText>
          <AppText variant="body2" color={colors.textSecondary} style={styles.unit}>
            {unit}
          </AppText>
        </View>
        <AppBadge label={stockLabel} variant={stockVariant} />
      </View>

      {minStock != null && (
        <AppText variant="caption" color={colors.textDisabled} style={styles.minStock}>
          Mínimo: {minStock} {unit}
        </AppText>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  info: { flex: 1, marginRight: spacing.sm },
  adjustBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  adjustText: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  stockRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stockValue: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  unit: { marginLeft: 4 },
  minStock: { marginTop: spacing.xs },
});
