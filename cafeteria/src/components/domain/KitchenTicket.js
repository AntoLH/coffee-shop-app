import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from '../common/AppText';
import AppButton from '../common/AppButton';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

export default function KitchenTicket({
  orderId,
  tableNumber,
  items = [],
  priority = 'normal',
  elapsedTime,
  onMarkReady,
  style,
}) {
  const isUrgent = priority === 'urgente';
  const accentColor = isUrgent ? colors.error : colors.primary;

  return (
    <View style={[styles.ticket, style]}>
      <View style={[styles.header, { backgroundColor: accentColor }]}>
        <View>
          <AppText style={styles.mesaLabel}>MESA</AppText>
          <AppText style={styles.mesaNumber}>{tableNumber ?? '—'}</AppText>
        </View>

        <View style={styles.headerRight}>
          {isUrgent && (
            <View style={styles.urgentPill}>
              <AppText style={styles.urgentText}>URGENTE</AppText>
            </View>
          )}
          <AppText style={styles.orderId}>#{orderId}</AppText>
          {elapsedTime && (
            <View style={styles.timerBadge}>
              <AppText style={[styles.timerText, { color: accentColor }]}>{elapsedTime}</AppText>
            </View>
          )}
        </View>
      </View>

      <View style={styles.itemsSection}>
        {items.map((item, i) => (
          <View key={i} style={[styles.itemRow, i < items.length - 1 && styles.itemBorder]}>
            <View style={[styles.qtyBadge, { borderColor: accentColor }]}>
              <AppText style={[styles.qty, { color: accentColor }]}>{item.quantity}</AppText>
            </View>
            <View style={styles.itemInfo}>
              <AppText variant="body1" style={item.ready && styles.itemDone} numberOfLines={2}>
                {item.name}
              </AppText>
              {item.notes && (
                <AppText variant="caption" color={colors.warning} style={styles.notes}>
                  ↳ {item.notes}
                </AppText>
              )}
            </View>
            {item.ready && (
              <AppText style={styles.checkMark}>✓</AppText>
            )}
          </View>
        ))}
      </View>

      {onMarkReady && (
        <View style={styles.footer}>
          <AppButton
            label="Marcar como listo"
            onPress={() => onMarkReady(orderId)}
            variant="primary"
            size="md"
            fullWidth
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  ticket: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.md,
  },
  mesaLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    color: 'rgba(255,255,255,0.7)',
    textTransform: 'uppercase',
  },
  mesaNumber: {
    fontSize: 32,
    fontWeight: '800',
    color: colors.textInverse,
    lineHeight: 38,
  },
  headerRight: {
    alignItems: 'flex-end',
    gap: spacing.xs,
  },
  urgentPill: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.round,
  },
  urgentText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.error,
    letterSpacing: 0.5,
  },
  orderId: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.75)',
  },
  timerBadge: {
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.round,
  },
  timerText: {
    fontSize: 12,
    fontWeight: '700',
  },
  itemsSection: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  itemBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  qtyBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qty: {
    fontSize: 13,
    fontWeight: '800',
  },
  itemInfo: {
    flex: 1,
  },
  itemDone: {
    textDecorationLine: 'line-through',
    color: colors.textDisabled,
  },
  notes: {
    marginTop: 2,
  },
  checkMark: {
    fontSize: 18,
    color: colors.success,
    fontWeight: '700',
  },
  footer: {
    padding: spacing.md,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
});
