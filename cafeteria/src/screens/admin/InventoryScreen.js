import React, { useCallback, useState } from 'react';
import { FlatList, Image, RefreshControl, StyleSheet, View, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getInventarioProductos } from '../../api/inventario';
import {
  AppLoader,
  AppErrorState,
  AppText,
  AppEmptyState,
} from '../../components/common';
import { AdminShell } from '../../components/layout';
import { CATEGORIES, getProductCategory, getCategoryColor } from '../../constants/categories';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';
import env from '../../env';

const DEFAULT_IMAGE = require('../../../assets/images/products/default_product.png');

const getStockConfig = (item) => {
  if (!item.tiene_receta) {
    return { color: colors.textDisabled, label: 'Sin receta', dot: false };
  }
  const s = item.stock_calculado;
  if (s === null) return { color: colors.textDisabled, label: 'Sin datos', dot: false };
  if (s === 0) return { color: colors.error, label: 'Agotado', dot: true };
  if (s <= 3) return { color: colors.error, label: 'Crítico', dot: true };
  if (s <= 10) return { color: colors.warning, label: 'Stock bajo', dot: true };
  return { color: colors.success, label: 'Disponible', dot: true };
};

const getStockDisplay = (item) => {
  if (!item.tiene_receta) return 'Sin receta';
  if (item.stock_calculado === null) return '—';
  return `${item.stock_calculado} uds.`;
};

function ProductThumb({ uri }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const fullUri = uri ? (uri.startsWith('http') ? uri : `${env.MEDIA_BASE}${uri}`) : null;

  if (fullUri && !error) {
    return (
      <View style={thumbStyles.wrap}>
        {loading && <ActivityIndicator size="small" color={colors.textDisabled} style={thumbStyles.loader} />}
        <Image
          source={{ uri: fullUri }}
          style={thumbStyles.image}
          resizeMode="cover"
          onLoad={() => setLoading(false)}
          onError={() => { setLoading(false); setError(true); }}
        />
      </View>
    );
  }
  return (
    <Image source={DEFAULT_IMAGE} style={thumbStyles.defaultImage} resizeMode="cover" />
  );
}

const thumbStyles = StyleSheet.create({
  wrap: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
    flexShrink: 0,
  },
  image: { width: 64, height: 64 },
  defaultImage: { width: 64, height: 64, borderRadius: borderRadius.md },
  loader: { position: 'absolute' },
});

function InventoryItem({ item }) {
  const catId = getProductCategory(item.nombre);
  const catColor = getCategoryColor(catId);
  const catLabel = CATEGORIES.find((c) => c.id === catId)?.label ?? 'Otros';
  const stockConfig = getStockConfig(item);
  const stockDisplay = getStockDisplay(item);

  return (
    <View style={styles.card}>
      <ProductThumb uri={item.imagen_url} />

      <View style={styles.info}>
        <AppText variant="body1" numberOfLines={1} style={styles.name}>{item.nombre}</AppText>
        <View style={styles.meta}>
          <View style={[styles.catChip, { borderColor: catColor + '50' }]}>
            <AppText variant="caption" style={{ color: catColor, fontWeight: '600' }}>{catLabel}</AppText>
          </View>
          <AppText variant="caption" color={colors.textSecondary}>
            {`$${Number(item.precio).toFixed(2)}`}
          </AppText>
        </View>
        {item.ingredientes_criticos?.length > 0 && (
          <AppText variant="caption" color={colors.error} numberOfLines={1} style={styles.criticoText}>
            {`Ingredientes bajos: ${item.ingredientes_criticos.join(', ')}`}
          </AppText>
        )}
      </View>

      <View style={styles.stockWrap}>
        <View style={[styles.stockBadge, { backgroundColor: stockConfig.color + '14' }]}>
          {stockConfig.dot && (
            <View style={[styles.stockDot, { backgroundColor: stockConfig.color }]} />
          )}
          <AppText style={[styles.stockLabel, { color: stockConfig.color }]}>
            {stockConfig.label}
          </AppText>
        </View>
        <AppText variant="caption" color={colors.textSecondary} style={styles.stockCount}>
          {stockDisplay}
        </AppText>
      </View>
    </View>
  );
}

export default function InventoryScreen({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const fetchProductos = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getInventarioProductos();
      setProductos(data);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchProductos(); }, [fetchProductos]));

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchProductos(true);
  }, [fetchProductos]);

  const criticos = productos.filter((p) => {
    const s = p.stock_calculado;
    return p.tiene_receta && s !== null && s > 0 && s <= 3;
  }).length;
  const agotados = productos.filter((p) => p.tiene_receta && p.stock_calculado === 0).length;

  return (
    <AdminShell
      title="Inventario"
      subtitle={productos.length > 0 ? `${productos.length} productos` : undefined}
      navigation={navigation}
      currentRoute={SCREENS.INVENTORY}
      headerRightActions={[{ icon: 'refresh', label: 'Actualizar', onPress: () => fetchProductos() }]}
    >
      {!loading && !error && (agotados > 0 || criticos > 0) && (
        <View style={styles.alertBar}>
          {agotados > 0 && (
            <View style={styles.alertChip}>
              <View style={[styles.alertDot, { backgroundColor: colors.error }]} />
              <AppText variant="caption" color={colors.error} style={{ fontWeight: '700' }}>
                {agotados} agotado{agotados !== 1 ? 's' : ''}
              </AppText>
            </View>
          )}
          {criticos > 0 && (
            <View style={styles.alertChip}>
              <View style={[styles.alertDot, { backgroundColor: colors.warning }]} />
              <AppText variant="caption" color={colors.warning} style={{ fontWeight: '700' }}>
                {criticos} crítico{criticos !== 1 ? 's' : ''}
              </AppText>
            </View>
          )}
        </View>
      )}

      {loading ? (
        <AppLoader message="Cargando inventario..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo cargar el inventario" onRetry={() => fetchProductos()} />
      ) : productos.length === 0 ? (
        <AppEmptyState
          icon="package-variant-closed"
          iconColor={colors.textDisabled}
          title="Sin productos"
          subtitle="No se encontraron productos en el catálogo"
          actionLabel="Actualizar"
          onAction={() => fetchProductos()}
        />
      ) : (
        <FlatList
          data={productos}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => <InventoryItem item={item} />}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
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
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  alertBar: {
    flexDirection: 'row',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  alertChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  alertDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  list: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
  },
  separator: {
    height: spacing.sm,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.xs,
  },
  info: {
    flex: 1,
    gap: spacing.xs,
  },
  name: {
    color: colors.textPrimary,
    fontWeight: '600',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  catChip: {
    borderWidth: 1,
    borderRadius: borderRadius.xs,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 2,
  },
  criticoText: {
    marginTop: 1,
  },
  stockWrap: {
    alignItems: 'flex-end',
    gap: 4,
    flexShrink: 0,
  },
  stockBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  stockDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  stockLabel: {
    fontSize: 11,
    fontWeight: '700',
  },
  stockCount: {
    fontSize: 10,
  },
});
