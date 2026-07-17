import React, { useCallback, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getPedidosActivos } from '../../api/pedidos';
import { AppLoader, AppErrorState, AppText, AppEmptyState } from '../../components/common';
import { AdminShell } from '../../components/layout';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const ESTADO_COLOR = {
  Pendiente: colors.warning,
  'En Preparación': colors.info,
  Listo: colors.success,
  Pagado: colors.textSecondary,
  Cancelado: colors.error,
};

const fmt = (v) => `$${Number(v ?? 0).toFixed(2)}`;

function PedidoRow({ item }) {
  const color = ESTADO_COLOR[item.estado] ?? colors.textSecondary;
  return (
    <View style={styles.row}>
      <View style={styles.rowLeft}>
        <AppText variant="label">Mesa {item.num_mesa} — Pedido #{item.id}</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {item.nombre_cliente} · {item.hora}
        </AppText>
      </View>
      <View style={styles.rowRight}>
        <View style={[styles.badge, { backgroundColor: color + '20' }]}>
          <AppText variant="caption" style={{ color, fontWeight: '700' }}>{item.estado}</AppText>
        </View>
        <AppText variant="label" color={colors.primary}>{fmt(item.total)}</AppText>
      </View>
    </View>
  );
}

export default function OrdersScreen({ navigation }) {
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchPedidos = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getPedidosActivos();
      setPedidos(data);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchPedidos(); }, [fetchPedidos]));

  return (
    <AdminShell
      title="Pedidos activos"
      subtitle={!loading && !error ? `${pedidos.length} pedidos` : undefined}
      navigation={navigation}
      currentRoute={SCREENS.ORDERS}
      headerRightActions={[{ icon: 'refresh', label: 'Actualizar', onPress: () => fetchPedidos() }]}
    >
      {loading ? (
        <AppLoader message="Cargando pedidos..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo conectar al servidor" onRetry={fetchPedidos} />
      ) : pedidos.length === 0 ? (
        <AppEmptyState title="Sin pedidos activos" subtitle="No hay pedidos en curso en este momento" />
      ) : (
        <FlatList
          data={pedidos}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <PedidoRow item={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchPedidos(true); }} colors={[colors.primary]} tintColor={colors.primary} />
          }
        />
      )}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.xs,
  },
  rowLeft: { flex: 1, gap: spacing.xs },
  rowRight: { alignItems: 'flex-end', gap: spacing.xs },
  badge: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
    borderRadius: borderRadius.round,
  },
});
