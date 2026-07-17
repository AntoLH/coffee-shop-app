import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getDashboardResumen } from '../../api/dashboard';
import { AppLoader, AppErrorState, AppText } from '../../components/common';
import { AdminShell } from '../../components/layout';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const fmt = (v) => `$${Number(v ?? 0).toFixed(2)}`;

function StatCard({ label, value, sub }) {
  return (
    <View style={styles.statCard}>
      <AppText variant="h3" color={colors.primary}>{value}</AppText>
      <AppText variant="label" color={colors.textSecondary}>{label}</AppText>
      {sub ? <AppText variant="caption" color={colors.textDisabled}>{sub}</AppText> : null}
    </View>
  );
}

function PayRow({ label, total }) {
  return (
    <View style={styles.payRow}>
      <AppText variant="body2" color={colors.textPrimary}>{label}</AppText>
      <AppText variant="label" color={colors.primary}>{fmt(total)}</AppText>
    </View>
  );
}

export default function SalesScreen({ navigation }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await getDashboardResumen({ rango: 'mes' });
      setData(res);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const efectivo = data?.pagos_por_metodo?.find((m) => m.metodo === 'Efectivo')?.total ?? 0;
  const tarjeta  = data?.pagos_por_metodo?.find((m) => m.metodo === 'Tarjeta')?.total ?? 0;
  const transf   = data?.pagos_por_metodo?.find((m) => m.metodo === 'Transferencia')?.total ?? 0;

  return (
    <AdminShell
      title="Ventas del mes"
      navigation={navigation}
      currentRoute={SCREENS.SALES}
      headerRightActions={[{ icon: 'refresh', label: 'Actualizar', onPress: () => fetchData() }]}
    >
      {loading ? (
        <AppLoader message="Cargando ventas..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo cargar las ventas" onRetry={fetchData} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData(true); }} colors={[colors.primary]} tintColor={colors.primary} />
          }
        >
          <View style={styles.statsRow}>
            <StatCard label="Total ventas" value={fmt(data?.total_ventas)} />
            <StatCard label="Pedidos cobrados" value={String(data?.total_pedidos_cobrados ?? 0)} />
          </View>
          <View style={styles.statsRow}>
            <StatCard label="Ticket promedio" value={fmt(data?.ticket_promedio)} />
            <StatCard label="Ticket máximo" value={fmt(data?.ticket_maximo)} />
          </View>

          <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
            DESGLOSE POR MÉTODO DE PAGO
          </AppText>
          <View style={styles.card}>
            <PayRow label="Efectivo" total={efectivo} />
            <View style={styles.divider} />
            <PayRow label="Tarjeta" total={tarjeta} />
            <View style={styles.divider} />
            <PayRow label="Transferencia" total={transf} />
          </View>

          {(data?.productos_top ?? []).length > 0 && (
            <>
              <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
                PRODUCTOS MÁS VENDIDOS
              </AppText>
              <View style={styles.card}>
                {data.productos_top.slice(0, 5).map((p, i) => (
                  <View key={p.nombre}>
                    <View style={styles.prodRow}>
                      <AppText variant="caption" color={colors.textDisabled} style={styles.rank}>{i + 1}</AppText>
                      <AppText variant="body2" style={styles.prodName} numberOfLines={1}>{p.nombre}</AppText>
                      <AppText variant="label" color={colors.accent}>{p.total_vendido} uds.</AppText>
                    </View>
                    {i < 4 && <View style={styles.divider} />}
                  </View>
                ))}
              </View>
            </>
          )}
        </ScrollView>
      )}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.xs,
    alignItems: 'center',
    ...shadows.xs,
  },
  sectionLabel: { marginTop: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    ...shadows.xs,
  },
  payRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
  },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: spacing.xs },
  prodRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xs + 2 },
  rank: { width: 16, textAlign: 'right' },
  prodName: { flex: 1 },
});
