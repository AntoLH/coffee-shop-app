import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import AppText from '../common/AppText';
import AppBadge from '../common/AppBadge';
import AppDivider from '../common/AppDivider';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const STATUS_CONFIG = {
  pendiente:  { badge: 'warning',   label: 'Pendiente' },
  en_proceso: { badge: 'info',      label: 'En proceso' },
  listo:      { badge: 'success',   label: 'Listo' },
  entregado:  { badge: 'secondary', label: 'Entregado' },
  cancelado:  { badge: 'error',     label: 'Cancelado' },
};

export default function OrderCard({
  orderId,
  tableNumber,
  items = [],
  status = 'pendiente',
  createdAt,
  total,
  onPress,
  style,
}) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.pendiente;
  const visibleItems = items.slice(0, 3);
  const remaining = items.length - visibleItems.length;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={[styles.card, style]}>
      <View style={styles.header}>
        <View>
          <AppText variant="label" color={colors.textSecondary}>
            Mesa {tableNumber ?? '—'}
          </AppText>
          <AppText variant="h4" style={styles.orderId}>
            Pedido #{orderId}
          </AppText>
        </View>
        <View style={styles.headerRight}>
          <AppBadge label={cfg.label} variant={cfg.badge} />
          {total != null && (
            <AppText variant="h4" color={colors.primary} style={styles.total}>
              ${Number(total).toFixed(2)}
            </AppText>
          )}
        </View>
      </View>

      <AppDivider style={styles.divider} />

      <View style={styles.items}>
        {visibleItems.map((item, i) => (
          <View key={i} style={styles.itemRow}>
            <View style={styles.qtyBadge}>
              <AppText style={styles.qty}>×{item.quantity}</AppText>
            </View>
            <AppText variant="body2" numberOfLines={1} style={styles.itemName}>
              {item.name}
            </AppText>
          </View>
        ))}
        {remaining > 0 && (
          <AppText variant="caption" color={colors.textDisabled} style={styles.more}>
            +{remaining} artículo{remaining !== 1 ? 's' : ''} más
          </AppText>
        )}
      </View>

      {createdAt && (
        <AppText variant="caption" color={colors.textDisabled} style={styles.time}>
          {createdAt}
        </AppText>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  orderId: { marginTop: 2 },
  headerRight: { alignItems: 'flex-end', gap: spacing.xs },
  total: { marginTop: 2 },
  divider: { marginVertical: spacing.sm },
  items: { gap: spacing.xs },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  qtyBadge: {
    backgroundColor: colors.primarySurface,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: borderRadius.xs,
  },
  qty: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.primary,
  },
  itemName: {
    flex: 1,
    color: colors.textPrimary,
  },
  more: {
    marginTop: spacing.xs,
    marginLeft: 44,
  },
  time: {
    marginTop: spacing.sm,
  },
});
