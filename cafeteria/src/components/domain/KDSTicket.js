import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppText from '../common/AppText';
import AppButton from '../common/AppButton';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

function parseMinutes(str) {
  if (!str) return 0;
  const h = str.match(/(\d+)h/);
  const m = str.match(/(\d+)m/);
  return (h ? parseInt(h[1]) * 60 : 0) + (m ? parseInt(m[1]) : 0);
}

export default function KDSTicket({
  orderId,
  tableNumber,
  items = [],
  elapsedTime,
  accentColor = colors.primary,
  onAction,
  actionLabel,
  readOnly = false,
}) {
  const mins = parseMinutes(elapsedTime);
  const ticketColor = readOnly
    ? accentColor
    : mins >= 20 ? colors.error
      : mins >= 10 ? colors.warning
        : accentColor;

  return (
    <View style={[styles.card, { borderTopColor: ticketColor }]}>
      <View style={styles.header}>
        <View style={styles.mesaRow}>
          <AppText variant="h2" style={[styles.mesa, { color: ticketColor }]}>
            {tableNumber}
          </AppText>
          <AppText variant="caption" color={colors.textDisabled} style={styles.orderId}>
            #{orderId}
          </AppText>
        </View>
        {elapsedTime ? (
          <View style={[styles.timeBadge, { borderColor: ticketColor + '60', backgroundColor: ticketColor + '10' }]}>
            <AppText variant="caption" style={[styles.timeText, { color: ticketColor, fontWeight: mins >= 10 ? '700' : '600' }]}>
              {elapsedTime}
            </AppText>
          </View>
        ) : null}
      </View>

      <View style={styles.items}>
        {items.map((item, i) => (
          <View key={i} style={styles.itemRow}>
            <View style={[styles.qtyCircle, { backgroundColor: ticketColor + '18' }]}>
              <AppText variant="label" style={[styles.qtyText, { color: ticketColor }]}>
                {item.quantity}
              </AppText>
            </View>
            <AppText variant="body2" numberOfLines={2} style={styles.itemName}>
              {item.name}
            </AppText>
          </View>
        ))}
      </View>

      {!readOnly && onAction ? (
        <View style={styles.action}>
          <AppButton
            label={actionLabel}
            onPress={() => onAction(orderId)}
            fullWidth
            size="sm"
            variant="primary"
          />
        </View>
      ) : readOnly ? (
        <View style={[styles.readOnlyBadge, { backgroundColor: accentColor + '14' }]}>
          <AppText variant="caption" style={{ color: accentColor }}>
            Listo para cobrar
          </AppText>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderTopWidth: 4,
    marginBottom: spacing.md,
    overflow: 'hidden',
    ...shadows.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  mesaRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: spacing.xs,
  },
  mesa: {
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 34,
  },
  orderId: {
    marginLeft: 2,
  },
  timeBadge: {
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 3,
  },
  timeText: {
    fontSize: 11,
  },
  items: {
    paddingHorizontal: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  qtyCircle: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  qtyText: {
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  itemName: {
    flex: 1,
    color: colors.textPrimary,
  },
  action: {
    padding: spacing.md,
    paddingTop: spacing.sm,
  },
  readOnlyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginHorizontal: spacing.md,
    marginBottom: spacing.md,
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.sm,
    borderRadius: borderRadius.sm,
  },
});
