import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppCard from '../common/AppCard';
import AppText from '../common/AppText';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const TREND_SYMBOL = {
  up:      { symbol: '↑', color: colors.success },
  down:    { symbol: '↓', color: colors.error },
  neutral: { symbol: '—', color: colors.textDisabled },
};

export default function StatCard({ label, value, trend, trendValue, style }) {
  const trendCfg = trend ? (TREND_SYMBOL[trend] ?? TREND_SYMBOL.neutral) : null;

  return (
    <AppCard elevated padding="md" style={style}>
      <AppText variant="caption" color={colors.textSecondary} style={styles.label}>
        {label}
      </AppText>
      <AppText variant="h2" style={styles.value}>{value}</AppText>
      {trendCfg && trendValue && (
        <View style={styles.trend}>
          <AppText variant="caption" color={trendCfg.color} style={styles.trendText}>
            {trendCfg.symbol} {trendValue}
          </AppText>
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  label: {
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  value: {
    marginBottom: 4,
  },
  trend: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trendText: {
    fontWeight: '600',
  },
});
