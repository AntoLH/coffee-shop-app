import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import AppText from '../common/AppText';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const STATUS_CONFIG = {
  libre:     { accent: colors.success, bg: colors.success + '10', label: 'Libre' },
  ocupada:   { accent: colors.warning, bg: colors.warning + '10', label: 'Ocupada' },
  reservada: { accent: colors.info,    bg: colors.info + '10',    label: 'Reservada' },
};

function parseMinutes(str) {
  if (!str) return 0;
  const h = str.match(/(\d+)h/);
  const m = str.match(/(\d+)m/);
  return (h ? parseInt(h[1]) * 60 : 0) + (m ? parseInt(m[1]) : 0);
}

const calcElapsed = (horaStr) => {
  if (!horaStr) return '';
  const [h, m] = horaStr.split(':').map(Number);
  const now = new Date();
  const diff = now.getHours() * 60 + now.getMinutes() - (h * 60 + m);
  if (diff <= 0) return '0m';
  return diff < 60 ? `${diff}m` : `${Math.floor(diff / 60)}h ${diff % 60}m`;
};

export default function TableCard({
  tableNumber,
  status = 'libre',
  orderTotal,
  orderHora,
  orderEstado,
  onPress,
  style,
}) {
  const cfg = STATUS_CONFIG[status] ?? STATUS_CONFIG.libre;
  const isOcupada = status === 'ocupada';

  const elapsed = isOcupada && orderHora ? calcElapsed(orderHora) : '';
  const mins = elapsed ? parseMinutes(elapsed) : 0;

  const accentColor = isOcupada
    ? mins >= 20 ? colors.error
      : mins >= 10 ? colors.warning
        : colors.success + 'CC'
    : cfg.accent;

  const orderEstadoColor = {
    'Pendiente': colors.warning,
    'En Preparación': colors.info,
    'Listo': colors.success,
  }[orderEstado] ?? colors.textSecondary;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.82} style={[styles.card, style]}>
      <View style={[styles.accentBar, { backgroundColor: accentColor }]} />

      <View style={[styles.body, { backgroundColor: isOcupada ? accentColor + '08' : 'transparent' }]}>
        <AppText style={styles.bigNumber}>{tableNumber}</AppText>

        <View style={[styles.statusPill, { backgroundColor: cfg.bg }]}>
          <View style={[styles.statusDot, { backgroundColor: cfg.accent }]} />
          <AppText style={[styles.statusLabel, { color: cfg.accent }]}>
            {cfg.label}
          </AppText>
        </View>

        {isOcupada && (orderTotal !== undefined || elapsed) && (
          <View style={styles.orderInfo}>
            {orderTotal !== undefined && (
              <AppText style={styles.orderTotal}>
                {`$${Number(orderTotal).toFixed(2)}`}
              </AppText>
            )}
            <View style={styles.orderMeta}>
              {elapsed ? (
                <View style={styles.metaChip}>
                  <AppText style={[styles.metaText, mins >= 20 && { color: colors.error, fontWeight: '700' }]}>
                    {elapsed}
                  </AppText>
                </View>
              ) : null}
              {orderEstado ? (
                <View style={[styles.metaChip, { backgroundColor: orderEstadoColor + '14' }]}>
                  <AppText style={[styles.metaText, { color: orderEstadoColor, fontWeight: '600' }]}>
                    {orderEstado}
                  </AppText>
                </View>
              ) : null}
            </View>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    minHeight: 148,
    ...shadows.md,
  },
  accentBar: { height: 5 },
  body: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.sm,
    gap: spacing.xs,
  },
  bigNumber: {
    fontSize: 44,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 52,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
    borderRadius: borderRadius.round,
    gap: 5,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  statusLabel: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.4,
  },
  orderInfo: {
    alignItems: 'center',
    gap: 3,
    width: '100%',
    marginTop: spacing.xs,
  },
  orderTotal: {
    fontSize: 15,
    fontWeight: '800',
    color: colors.primary,
    lineHeight: 20,
  },
  orderMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  metaChip: {
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: borderRadius.xs,
    backgroundColor: colors.background,
  },
  metaText: {
    fontSize: 9,
    color: colors.textSecondary,
    lineHeight: 13,
  },
});
