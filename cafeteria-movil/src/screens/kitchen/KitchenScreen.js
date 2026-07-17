import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getCocinaOrders, marcarEnPreparacion, marcarListo } from '../../api/cocina';
import { getPedidosListos } from '../../api/caja';
import {
  AppHeader,
  AppLoader,
  AppErrorState,
  AppText,
  AppEmptyState,
} from '../../components/common';
import { KDSTicket } from '../../components/domain';
import { useAuth } from '../../context/AuthContext';
import { useDrawer } from '../../context/DrawerContext';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';
import { layout } from '../../theme/layout';

const calcElapsed = (horaStr) => {
  if (!horaStr) return '0m';
  const [h, m] = horaStr.split(':').map(Number);
  const now = new Date();
  const diff = now.getHours() * 60 + now.getMinutes() - (h * 60 + m);
  if (diff <= 0) return '0m';
  return diff < 60 ? `${diff}m` : `${Math.floor(diff / 60)}h ${diff % 60}m`;
};

function KDSColumn({ title, count, accentColor, data, onAction, actionLabel, actionIcon, readOnly, refreshing, onRefresh }) {
  const isEmpty = data.length === 0;
  return (
    <View style={[styles.column, layout.isTablet && styles.columnTablet]}>
      <View style={[styles.colHeader, { borderBottomColor: accentColor }]}>
        <View style={[styles.colDot, { backgroundColor: accentColor }]} />
        <AppText variant="label" color={colors.textPrimary} style={styles.colTitle}>
          {title}
        </AppText>
        <View style={[styles.colBadge, { backgroundColor: accentColor + '20' }]}>
          <AppText variant="caption" style={{ color: accentColor, fontWeight: '700' }}>
            {count}
          </AppText>
        </View>
      </View>

      {isEmpty ? (
        <ScrollView
          contentContainerStyle={styles.colEmpty}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[accentColor]} tintColor={accentColor} />
          }
        >
          <AppText variant="body2" color={colors.textDisabled} align="center">
            Sin pedidos
          </AppText>
        </ScrollView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.colContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[accentColor]} tintColor={accentColor} />
          }
        >
          {data.map((item) => (
            <KDSTicket
              key={item.id}
              orderId={item.id}
              tableNumber={item.num_mesa}
              items={item.detalles.map((d) => ({ name: d.nombre_producto, quantity: d.cantidad }))}
              elapsedTime={calcElapsed(item.hora)}
              accentColor={accentColor}
              onAction={onAction}
              actionLabel={actionLabel}
              actionIcon={actionIcon}
              readOnly={readOnly}
            />
          ))}
        </ScrollView>
      )}
    </View>
  );
}

export default function KitchenScreen() {
  const { user } = useAuth();
  const { open } = useDrawer();
  const [pendientes, setPendientes] = useState([]);
  const [enPreparacion, setEnPreparacion] = useState([]);
  const [listos, setListos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState(0);

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const [cocina, listo] = await Promise.all([
        getCocinaOrders(),
        getPedidosListos().catch(() => []),
      ]);
      setPendientes(cocina.filter((p) => p.estado === 'Pendiente'));
      setEnPreparacion(cocina.filter((p) => p.estado === 'En Preparación'));
      setListos(listo);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchAll(true);
  }, [fetchAll]);

  useFocusEffect(useCallback(() => {
    fetchAll();
    // refresco automatico cada 30s
    const interval = setInterval(fetchAll, 30000);
    return () => clearInterval(interval);
  }, [fetchAll]));

  const handleIniciar = useCallback(async (pedidoId) => {
    try {
      await marcarEnPreparacion(pedidoId);
      await fetchAll();
    } catch { /* refresh anyway */ }
  }, [fetchAll]);

  const handleListo = useCallback(async (pedidoId) => {
    try {
      await marcarListo(pedidoId);
      await fetchAll();
    } catch { /* refresh anyway */ }
  }, [fetchAll]);

  const COLS = [
    {
      title: 'Pendientes',
      color: colors.warning,
      data: pendientes,
      onAction: handleIniciar,
      actionLabel: 'Iniciar preparación',
      actionIcon: 'play-circle-outline',
      readOnly: false,
    },
    {
      title: 'En Preparación',
      color: colors.info,
      data: enPreparacion,
      onAction: handleListo,
      actionLabel: 'Marcar listo',
      actionIcon: 'check-circle-outline',
      readOnly: false,
    },
    {
      title: 'Listos',
      color: colors.success,
      data: listos,
      readOnly: true,
    },
  ];

  const totalActive = pendientes.length + enPreparacion.length;
  const subtitle = totalActive > 0
    ? `${totalActive} pedido${totalActive !== 1 ? 's' : ''} activo${totalActive !== 1 ? 's' : ''}`
    : user ? `${user.nombre} ${user.apellido_paterno}` : undefined;

  return (
    <View style={styles.container}>
      <AppHeader
        title="Cocina"
        subtitle={subtitle}
        leftIcon="menu"
        onLeftPress={open}
        rightActions={[
          { icon: 'refresh', label: 'Actualizar', onPress: fetchAll },
        ]}
      />

      {loading ? (
        <AppLoader message="Cargando pedidos..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo conectar al servidor" onRetry={fetchAll} />
      ) : layout.isTablet ? (
        /* vista tablet */
        <View style={styles.tabletRow}>
          {COLS.map((col) => (
            <KDSColumn
              key={col.title}
              title={col.title}
              count={col.data.length}
              accentColor={col.color}
              data={col.data}
              onAction={col.onAction}
              actionLabel={col.actionLabel}
              actionIcon={col.actionIcon}
              readOnly={col.readOnly}
              refreshing={refreshing}
              onRefresh={handleRefresh}
            />
          ))}
        </View>
      ) : (
        /* vista movil */
        <View style={styles.mobileRoot}>
          <View style={styles.tabs}>
            {COLS.map((col, i) => {
              const active = activeTab === i;
              return (
                <TouchableOpacity
                  key={col.title}
                  style={[styles.tab, active && { borderBottomColor: col.color, borderBottomWidth: 3 }]}
                  onPress={() => setActiveTab(i)}
                  activeOpacity={0.75}
                >
                  <AppText
                    variant="label"
                    style={[styles.tabLabel, { color: active ? col.color : colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {col.title}
                  </AppText>
                  {col.data.length > 0 && (
                    <View style={[styles.tabBadge, { backgroundColor: col.color }]}>
                      <AppText variant="caption" color={colors.textInverse} style={styles.tabBadgeText}>
                        {col.data.length}
                      </AppText>
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {(() => {
            const col = COLS[activeTab];
            return (
              <KDSColumn
                title={col.title}
                count={col.data.length}
                accentColor={col.color}
                data={col.data}
                onAction={col.onAction}
                actionLabel={col.actionLabel}
                actionIcon={col.actionIcon}
                readOnly={col.readOnly}
                refreshing={refreshing}
                onRefresh={handleRefresh}
              />
            );
          })()}
        </View>
      )}
    </View>
  );
}

const COLUMN_WIDTH = layout.isTablet
  ? (layout.screenWidth - spacing.md * 4) / 3
  : layout.screenWidth - spacing.md * 2;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  tabletRow: {
    flex: 1,
    flexDirection: 'row',
    padding: spacing.md,
    gap: spacing.sm,
  },
  mobileRoot: {
    flex: 1,
  },
  tabs: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.xs,
    gap: 4,
    borderBottomWidth: 3,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontSize: 12,
  },
  tabBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  tabBadgeText: {
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 13,
  },
  column: {
    flex: 1,
    backgroundColor: colors.background,
  },
  columnTablet: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    ...shadows.xs,
  },
  colHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    backgroundColor: colors.surface,
    borderBottomWidth: 2,
  },
  colDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  colTitle: {
    flex: 1,
    fontWeight: '700',
  },
  colBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  colEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    padding: spacing.xl,
    flex: 1,
  },
  colContent: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
});
