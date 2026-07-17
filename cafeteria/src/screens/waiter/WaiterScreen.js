import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getMesas } from '../../api/mesas';
import { getPedidosActivos, crearPedido } from '../../api/pedidos';
import { AppHeader, AppLoader, AppErrorState, AppText, AppEmptyState } from '../../components/common';
import { TableCard } from '../../components/domain';
import { SCREENS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { useDrawer } from '../../context/DrawerContext';
import { colors } from '../../theme/colors';
import { spacing, shadows } from '../../theme/spacing';
import { layout } from '../../theme/layout';

function StatPill({ count, label, color = colors.textPrimary }) {
  return (
    <View style={pillStyles.wrap}>
      <AppText style={[pillStyles.count, { color }]}>{count}</AppText>
      <AppText variant="caption" color={colors.textSecondary}>{label}</AppText>
    </View>
  );
}

const pillStyles = StyleSheet.create({
  wrap: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm + 2,
  },
  count: {
    fontSize: 22,
    fontWeight: '800',
    lineHeight: 28,
  },
});

export default function WaiterScreen({ navigation }) {
  const { user } = useAuth();
  const { open } = useDrawer();
  const [mesas, setMesas] = useState([]);
  const [pedidosActivos, setPedidosActivos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [mesasData, pedidosData] = await Promise.all([
        getMesas(),
        getPedidosActivos().catch(() => []),
      ]);
      setMesas(mesasData);
      setPedidosActivos(pedidosData);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData(true);
  }, [fetchData]);

  const getPedidoForMesa = (mesaId) =>
    pedidosActivos.find((p) => p.id_mesa === mesaId) ?? null;

  const [creando, setCreando] = useState(false);

  const handleMesaPress = async (mesa) => {
    const pedidoActivo = getPedidoForMesa(mesa.id);
    if (pedidoActivo) {
      navigation.navigate(SCREENS.PEDIDO_DETALLE, { pedidoId: pedidoActivo.id, mesa });
      return;
    }
    if (creando) return;
    setCreando(true);
    try {
      const pedido = await crearPedido({
        id_mesa: mesa.id,
        nombre_cliente: `Mesa ${mesa.num_mesa}`,
        id_usuario: user.id,
        observaciones: null,
      });
      navigation.navigate(SCREENS.PEDIDO_DETALLE, { pedidoId: pedido.id, mesa });
    } finally {
      setCreando(false);
    }
  };

  const libres = mesas.filter((m) => !getPedidoForMesa(m.id)).length;
  const ocupadas = mesas.length - libres;

  const renderMesa = ({ item }) => {
    const pedidoActivo = getPedidoForMesa(item.id);
    return (
      <TableCard
        tableNumber={item.num_mesa}
        status={pedidoActivo ? 'ocupada' : 'libre'}
        orderCount={pedidoActivo ? 1 : 0}
        orderTotal={pedidoActivo?.total}
        orderHora={pedidoActivo?.hora}
        orderEstado={pedidoActivo?.estado}
        onPress={() => handleMesaPress(item)}
        style={styles.card}
      />
    );
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Mesas"
        subtitle={user ? `${user.nombre} ${user.apellido_paterno}` : undefined}
        leftIcon="menu"
        onLeftPress={open}
        rightActions={[
          { icon: 'refresh', label: 'Actualizar', onPress: fetchData },
        ]}
      />

      {!loading && !error && mesas.length > 0 && (
        <View style={styles.statsBar}>
          <StatPill count={mesas.length} label="Total" color={colors.textPrimary} />
          <View style={styles.statsDivider} />
          <StatPill count={libres} label="Libres" color={colors.success} />
          <View style={styles.statsDivider} />
          <StatPill count={ocupadas} label="Ocupadas" color={colors.warning} />
        </View>
      )}

      {loading ? (
        <AppLoader message="Cargando mesas..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo conectar al servidor" onRetry={fetchData} />
      ) : mesas.length === 0 ? (
        <AppEmptyState
          icon="table-furniture"
          iconColor={colors.textDisabled}
          title="Sin mesas"
          subtitle="No hay mesas registradas"
          actionLabel="Reintentar"
          onAction={fetchData}
        />
      ) : (
        <FlatList
          data={mesas}
          keyExtractor={(item) => String(item.id)}
          numColumns={layout.gridCols}
          key={`grid-${layout.gridCols}`}
          renderItem={renderMesa}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={layout.gridCols > 1 ? styles.row : undefined}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    ...shadows.xs,
  },
  statsDivider: {
    width: 1,
    height: 32,
    backgroundColor: colors.divider,
  },
  grid: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  row: {
    gap: spacing.md,
    marginBottom: spacing.md,
  },
  card: {
    flex: 1,
  },
});
