import React, { useCallback, useState } from 'react';
import {
  Dimensions,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { getDashboardResumen, getDashboardFinanciero } from '../../api/dashboard';
import { AppLoader, AppErrorState, AppText } from '../../components/common';
import { AdminShell } from '../../components/layout';
import { useAuth } from '../../context/AuthContext';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const { width: SCREEN_W } = Dimensions.get('window');
const CHART_W = SCREEN_W - spacing.md * 2;

const fmt  = (v) => `$${Number(v ?? 0).toFixed(0)}`;
const fmtK = (v) => {
  const n = Number(v ?? 0);
  return n >= 1000 ? `$${(n / 1000).toFixed(1)}k` : `$${n.toFixed(0)}`;
};

const RANGOS = [
  { key: 'hoy',    label: 'Hoy' },
  { key: 'semana', label: 'Semana' },
  { key: 'mes',    label: 'Mes' },
];

const CHART_CFG = {
  backgroundColor: colors.surface,
  backgroundGradientFrom: colors.surface,
  backgroundGradientTo: colors.surface,
  color: (opacity = 1) => `rgba(74, 44, 42, ${opacity})`,
  labelColor: () => colors.textSecondary,
  strokeWidth: 2,
  decimalPlaces: 0,
  propsForDots: { r: '4', strokeWidth: '2', stroke: colors.primary },
};

// tarjeta kpi
function KpiCard({ label, value, accent = false }) {
  return (
    <View style={[kpi.card, accent && kpi.cardAccent]}>
      <AppText style={[kpi.value, accent && { color: colors.textInverse }]}>{value}</AppText>
      <AppText style={[kpi.label, accent && { color: colors.primarySurface }]} numberOfLines={2}>
        {label}
      </AppText>
    </View>
  );
}

const kpi = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    gap: spacing.xs,
    minWidth: 76,
    ...shadows.sm,
  },
  cardAccent: {
    backgroundColor: colors.primary,
  },
  value: {
    fontSize: 20,
    fontWeight: '800',
    color: colors.textPrimary,
    lineHeight: 26,
    textAlign: 'center',
  },
  label: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    textAlign: 'center',
  },
});

// selector de rango
function RangeSelector({ active, onChange }) {
  return (
    <View style={range.wrap}>
      {RANGOS.map((r) => {
        const isActive = active === r.key;
        return (
          <TouchableOpacity
            key={r.key}
            style={[range.btn, isActive && range.btnActive]}
            onPress={() => onChange(r.key)}
            activeOpacity={0.75}
          >
            <AppText style={[range.label, { color: isActive ? colors.textInverse : colors.textSecondary }]}>
              {r.label}
            </AppText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const range = StyleSheet.create({
  wrap: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: 3,
    ...shadows.xs,
  },
  btn: {
    flex: 1,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  btnActive: { backgroundColor: colors.primary },
  label: { fontSize: 13, fontWeight: '700' },
});

// boton de accion rapida
function QuickAction({ label, onPress }) {
  return (
    <TouchableOpacity style={qa.btn} onPress={onPress} activeOpacity={0.7}>
      <AppText style={qa.label}>{label}</AppText>
    </TouchableOpacity>
  );
}

const qa = StyleSheet.create({
  btn: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.sm,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
    textAlign: 'center',
  },
});

// pantalla principal
export default function DashboardScreen({ navigation }) {
  const { user } = useAuth();
  const [rango, setRango] = useState('hoy');
  const [data, setData]   = useState(null);
  const [fin, setFin]     = useState(null);
  const [loading, setLoading]     = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError]         = useState(null);

  const fetchData = useCallback(async (selectedRango, silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const r = selectedRango ?? rango;
      const [res, finRes] = await Promise.all([
        getDashboardResumen({ rango: r }),
        getDashboardFinanciero({ rango: r }),
      ]);
      setData(res);
      setFin(finRes);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, [rango]);

  useFocusEffect(useCallback(() => { fetchData(rango); }, [rango]));

  const handleRango = (r) => { setRango(r); fetchData(r); };
  const handleRefresh = useCallback(() => { setRefreshing(true); fetchData(rango, true); }, [fetchData, rango]);

  // valores derivados
  const totalVentas  = Number(fin?.total_ventas ?? data?.total_ventas ?? 0);
  const totalGastos  = Number(fin?.total_gastos ?? 0);
  const ganancia     = Number(fin?.ganancia ?? 0);
  const pedidosCob   = data?.total_pedidos_cobrados ?? 0;
  const ticket       = Number(fin?.ticket_promedio ?? data?.ticket_promedio ?? 0);
  const mesasOcup    = data?.mesas_ocupadas ?? 0;
  const criticosCount = data?.productos_criticos_count ?? 0;
  const agotadosCount = data?.productos_agotados_count ?? 0;

  const totalEfectivo = (data?.pagos_por_metodo ?? []).find((m) => m.metodo === 'Efectivo')?.total ?? 0;
  const totalTarjeta  = (data?.pagos_por_metodo ?? []).find((m) => m.metodo === 'Tarjeta')?.total ?? 0;
  const totalTransf   = (data?.pagos_por_metodo ?? []).find((m) => m.metodo === 'Transferencia')?.total ?? 0;
  const totalPagos    = Number(totalEfectivo) + Number(totalTarjeta) + Number(totalTransf) || 1;

  // datos de la grafica
  const chartData = (() => {
    if (rango === 'hoy') {
      const horas = data?.ventas_por_hora ?? [];
      if (horas.length < 2) return null;
      return {
        labels: horas.map((h) => `${h.hora}h`),
        datasets: [{ data: horas.map((h) => Number(h.total)) }],
      };
    }
    const dias = data?.ventas_por_dia ?? [];
    if (dias.length < 2) return null;
    return {
      labels: dias.map((d) => d.fecha.slice(5)),
      datasets: [{ data: dias.map((d) => Number(d.total)) }],
    };
  })();

  const topProductos = (data?.productos_top ?? []).slice(0, 5);
  const alertas = agotadosCount + criticosCount;

  const goTo = (screen) => navigation.navigate(screen);

  return (
    <AdminShell
      title="Dashboard"
      subtitle={user ? `${user.nombre} ${user.apellido_paterno}` : undefined}
      navigation={navigation}
      currentRoute={SCREENS.DASHBOARD}
      headerRightActions={[{ icon: 'refresh', label: 'Actualizar', onPress: () => fetchData(rango) }]}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scroll}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={colors.primary} colors={[colors.primary]} />
        }
      >
        {/* selector de rango */}
        <View style={s.section}>
          <RangeSelector active={rango} onChange={handleRango} />
        </View>

        {loading ? (
          <AppLoader message="Cargando métricas…" />
        ) : error ? (
          <AppErrorState subtitle="No se pudo cargar el dashboard" onRetry={() => fetchData(rango)} />
        ) : (
          <>
            {/* alerta de inventario */}
            {alertas > 0 && (
              <TouchableOpacity
                style={s.alertBar}
                onPress={() => goTo(SCREENS.INVENTORY)}
                activeOpacity={0.8}
              >
                <AppText style={s.alertText}>
                  {agotadosCount > 0 ? `${agotadosCount} agotados` : ''}{agotadosCount > 0 && criticosCount > 0 ? ' · ' : ''}{criticosCount > 0 ? `${criticosCount} críticos` : ''} — ver inventario
                </AppText>
              </TouchableOpacity>
            )}

            {/* fila kpi */}
            <View style={s.section}>
              <View style={s.kpiRow}>
                <KpiCard label="Ventas" value={fmtK(totalVentas)} accent />
                <KpiCard label="Gastos" value={fmtK(totalGastos)} />
                <KpiCard label="Ganancia" value={fmtK(ganancia)} />
                <KpiCard label="Ticket" value={fmtK(ticket)} />
              </View>
            </View>

            {/* utilidad neta */}
            <View style={s.section}>
              <View style={[s.card, s.utilidadRow]}>
                <AppText style={s.sectionTitle}>Utilidad neta del período</AppText>
                <AppText style={[s.utilidadValue, { color: ganancia >= 0 ? colors.success : colors.error }]}>
                  {fmt(ganancia)}
                </AppText>
              </View>
            </View>

            {/* grafica */}
            <View style={s.section}>
              <AppText style={s.sectionTitle}>
                {rango === 'hoy' ? 'Ventas por hora' : 'Ventas por día'}
              </AppText>
              {chartData ? (
                <View style={s.chartCard}>
                  {rango === 'hoy' ? (
                    <BarChart
                      data={chartData}
                      width={CHART_W - spacing.md * 2}
                      height={180}
                      chartConfig={CHART_CFG}
                      fromZero
                      withInnerLines={false}
                      flatColor
                      style={s.chart}
                    />
                  ) : (
                    <LineChart
                      data={chartData}
                      width={CHART_W - spacing.md * 2}
                      height={180}
                      chartConfig={CHART_CFG}
                      bezier
                      withInnerLines={false}
                      withDots
                      style={s.chart}
                    />
                  )}
                </View>
              ) : (
                <View style={s.noData}>
                  <AppText variant="body2" color={colors.textDisabled} align="center">
                    Sin ventas en este período
                  </AppText>
                </View>
              )}
            </View>

            {/* ventas vs gastos */}
            {(() => {
              const dias = fin?.comparacion_por_dia ?? [];
              if (dias.length < 2) return null;
              const compChart = {
                labels: dias.map((d) => d.fecha.slice(5)),
                datasets: [
                  { data: dias.map((d) => Number(d.ventas)), color: () => colors.primary, strokeWidth: 2 },
                  { data: dias.map((d) => Number(d.gastos)), color: () => colors.accent, strokeWidth: 2 },
                ],
                legend: ['Ventas', 'Gastos'],
              };
              return (
                <View style={s.section}>
                  <AppText style={s.sectionTitle}>Ventas vs Gastos</AppText>
                  <View style={s.chartCard}>
                    <LineChart
                      data={compChart}
                      width={CHART_W - spacing.md * 2}
                      height={180}
                      chartConfig={CHART_CFG}
                      bezier
                      withInnerLines={false}
                      withDots={false}
                      style={s.chart}
                    />
                  </View>
                </View>
              );
            })()}

            {/* pagos y top productos */}
            <View style={[s.section, s.twoCol]}>

              {/* Métodos de pago */}
              <View style={[s.card, { flex: 1 }]}>
                <AppText style={s.cardTitle}>Pagos</AppText>
                {[
                  { label: 'Efectivo',       total: totalEfectivo },
                  { label: 'Tarjeta',        total: totalTarjeta  },
                  { label: 'Transferencia',  total: totalTransf   },
                ].map(({ label, total }) => {
                  const pct = Math.round((Number(total) / totalPagos) * 100);
                  return (
                    <View key={label} style={s.payRow}>
                      <AppText style={s.payLabel} numberOfLines={1}>{label}</AppText>
                      <AppText style={s.payPct}>{pct}%</AppText>
                    </View>
                  );
                })}
              </View>

              {/* Top productos */}
              <View style={[s.card, { flex: 1 }]}>
                <AppText style={s.cardTitle}>Top productos</AppText>
                {topProductos.length === 0 ? (
                  <AppText variant="caption" color={colors.textDisabled}>Sin datos</AppText>
                ) : (
                  topProductos.map((p, i) => (
                    <View key={p.nombre} style={s.prodRow}>
                      <AppText style={s.prodRank}>{i + 1}</AppText>
                      <AppText style={s.prodName} numberOfLines={1}>{p.nombre}</AppText>
                      <AppText style={s.prodQty}>{p.total_vendido}</AppText>
                    </View>
                  ))
                )}
              </View>

            </View>

            {/* accesos rapidos */}
            <View style={s.section}>
              <AppText style={s.sectionTitle}>Acciones rápidas</AppText>
              <View style={s.qaGrid}>
                <QuickAction label="Productos"  onPress={() => goTo(SCREENS.PRODUCTS)}  />
                <QuickAction label="Pedidos"    onPress={() => goTo(SCREENS.ORDERS)}    />
              </View>
              <View style={[s.qaGrid, { marginTop: spacing.sm }]}>
                <QuickAction label="Ventas"     onPress={() => goTo(SCREENS.SALES)}     />
                <QuickAction label="Inventario" onPress={() => goTo(SCREENS.INVENTORY)} />
              </View>
            </View>
          </>
        )}
      </ScrollView>
    </AdminShell>
  );
}

const s = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    paddingBottom: spacing.xxl,
  },
  section: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.lg,
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: spacing.sm,
  },
  alertBar: {
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
    backgroundColor: colors.warning + '18',
    borderRadius: borderRadius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderLeftWidth: 3,
    borderLeftColor: colors.warning,
  },
  alertText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.warning,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  chartCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    overflow: 'hidden',
    ...shadows.sm,
  },
  chart: {
    borderRadius: borderRadius.md,
  },
  noData: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.xl,
    alignItems: 'center',
    ...shadows.xs,
  },
  twoCol: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.sm,
  },
  cardTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  payRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  payLabel: {
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '500',
    flex: 1,
  },
  payPct: {
    fontSize: 12,
    fontWeight: '700',
    color: colors.primary,
  },
  prodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  prodRank: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textDisabled,
    width: 14,
  },
  prodName: {
    flex: 1,
    fontSize: 12,
    color: colors.textPrimary,
    fontWeight: '500',
  },
  prodQty: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.accent,
  },
  qaGrid: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  utilidadRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  utilidadValue: {
    fontSize: 22,
    fontWeight: '800',
  },
});
