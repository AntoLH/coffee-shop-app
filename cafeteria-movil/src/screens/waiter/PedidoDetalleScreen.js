import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  getPedidoCompleto,
  agregarProducto,
  eliminarProducto,
  enviarACocina,
  updateObservaciones,
} from '../../api/pedidos';
import { getProductos } from '../../api/productos';
import {
  AppHeader,
  AppText,
  AppButton,
  AppLoader,
  AppErrorState,
  AppModal,
} from '../../components/common';
import { SCREENS } from '../../constants';
import { CATEGORIES, getProductCategory, getCategoryColor } from '../../constants/categories';
import { ProductCard } from '../../components/domain';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';
import { layout } from '../../theme/layout';

const fmt = (value) => `$${Number(value).toFixed(2)}`;

const calcElapsed = (horaStr) => {
  if (!horaStr) return '';
  const [h, m] = horaStr.split(':').map(Number);
  const now = new Date();
  const diff = now.getHours() * 60 + now.getMinutes() - (h * 60 + m);
  if (diff <= 0) return '0m';
  return diff < 60 ? `${diff}m` : `${Math.floor(diff / 60)}h ${diff % 60}m`;
};

function StatusBar({ pedido, elapsed }) {
  const estadoColor = {
    Pendiente: colors.warning,
    'En Preparación': colors.info,
    Listo: colors.success,
    Pagado: colors.textSecondary,
    Cancelado: colors.error,
  }[pedido.estado] ?? colors.textSecondary;

  return (
    <View style={statusStyles.bar}>
      <View style={statusStyles.left}>
        <View style={[statusStyles.dot, { backgroundColor: estadoColor }]} />
        <AppText variant="label" style={{ color: estadoColor }}>
          {pedido.estado}
        </AppText>
      </View>
      <View style={statusStyles.right}>
        {pedido.nombre_cliente ? (
          <View style={statusStyles.pill}>
            <AppText variant="caption" color={colors.textSecondary} numberOfLines={1}>
              {pedido.nombre_cliente}
            </AppText>
          </View>
        ) : null}
        {elapsed ? (
          <View style={statusStyles.pill}>
            <AppText variant="caption" color={colors.textSecondary}>{elapsed}</AppText>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const statusStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
  },
});

function OrderItem({ detalle, onDelete, deleting, readOnly }) {
  return (
    <View style={itemStyles.row}>
      <View style={itemStyles.info}>
        <AppText variant="body2" numberOfLines={1} style={itemStyles.name}>
          {detalle.nombre_producto}
        </AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          ×{detalle.cantidad}
        </AppText>
      </View>
      <AppText variant="label" color={colors.primary} style={itemStyles.sub}>
        {fmt(detalle.subtotal)}
      </AppText>
      {!readOnly && (
        deleting ? (
          <ActivityIndicator size="small" color={colors.error} style={itemStyles.action} />
        ) : (
          <TouchableOpacity onPress={onDelete} style={itemStyles.deleteBtn}>
            <AppText style={itemStyles.deleteText}>✕</AppText>
          </TouchableOpacity>
        )
      )}
    </View>
  );
}

const itemStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  info: {
    flex: 1,
    gap: 1,
  },
  name: {
    color: colors.textPrimary,
  },
  sub: {
    marginHorizontal: spacing.sm,
    minWidth: 56,
    textAlign: 'right',
  },
  action: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteBtn: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: {
    fontSize: 16,
    color: colors.error,
    fontWeight: '700',
  },
});

function CategoryChips({ active, onSelect }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={chipStyles.scroll}
      style={chipStyles.container}
    >
      {CATEGORIES.map((cat) => {
        const isActive = active === cat.id;
        const chipColor = cat.color ?? colors.primary;
        return (
          <TouchableOpacity
            key={cat.id}
            style={[
              chipStyles.chip,
              isActive && { backgroundColor: chipColor + '18', borderColor: chipColor },
            ]}
            onPress={() => onSelect(cat.id)}
            activeOpacity={0.75}
          >
            <AppText
              variant="label"
              style={[chipStyles.label, { color: isActive ? chipColor : colors.textSecondary }]}
            >
              {cat.label}
            </AppText>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
  );
}

const chipStyles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  scroll: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.xxl,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  label: {
    fontSize: 12,
  },
});

export default function PedidoDetalleScreen({ navigation, route }) {
  const { pedidoId, mesa } = route.params ?? {};

  const [pedido, setPedido] = useState(null);
  const [productos, setProductos] = useState([]);
  const [loadingPedido, setLoadingPedido] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingProductos, setLoadingProductos] = useState(true);
  const [errorPedido, setErrorPedido] = useState(null);
  const [addingId, setAddingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [enviando, setEnviando] = useState(false);
  const [activeCategory, setActiveCategory] = useState('todos');
  const [elapsed, setElapsed] = useState('');
  const [obsModalVisible, setObsModalVisible] = useState(false);
  const [obsText, setObsText] = useState('');
  const [savingObs, setSavingObs] = useState(false);

  const fetchPedido = useCallback(async (silent = false) => {
    if (!silent) setLoadingPedido(true);
    setErrorPedido(null);
    try {
      const data = await getPedidoCompleto(pedidoId);
      setPedido(data);
    } catch (e) {
      setErrorPedido(e);
    } finally {
      if (!silent) setLoadingPedido(false);
      setRefreshing(false);
    }
  }, [pedidoId]);

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPedido(true);
  }, [fetchPedido]);

  useEffect(() => {
    fetchPedido();
    getProductos()
      .then(setProductos)
      .catch(() => {})
      .finally(() => setLoadingProductos(false));
  }, [fetchPedido]);

  useEffect(() => {
    if (!pedido?.hora) return;
    const update = () => setElapsed(calcElapsed(pedido.hora));
    update();
    const interval = setInterval(update, 30000);
    return () => clearInterval(interval);
  }, [pedido?.hora]);

  const isPendiente = pedido?.estado === 'Pendiente';

  const quantityMap = useMemo(() => {
    const map = {};
    (pedido?.detalles ?? []).forEach((d) => {
      map[d.id_producto] = (map[d.id_producto] ?? 0) + d.cantidad;
    });
    return map;
  }, [pedido?.detalles]);

  const filteredProducts = useMemo(() => {
    if (activeCategory === 'todos') return productos;
    return productos.filter((p) => getProductCategory(p.nombre) === activeCategory);
  }, [productos, activeCategory]);

  const handleAgregar = async (producto) => {
    setAddingId(producto.id);
    try {
      await agregarProducto(pedidoId, { id_producto: producto.id, cantidad: 1 });
      await fetchPedido();
    } finally {
      setAddingId(null);
    }
  };

  const handleEliminar = async (detalleId) => {
    setDeletingId(detalleId);
    try {
      await eliminarProducto(pedidoId, detalleId);
      await fetchPedido();
    } finally {
      setDeletingId(null);
    }
  };

  const handleRemoveProduct = async (productId) => {
    const detalles = pedido?.detalles ?? [];
    const target = [...detalles].reverse().find((d) => d.id_producto === productId);
    if (target) await handleEliminar(target.id);
  };

  const handleOpenObs = () => {
    setObsText(pedido?.observaciones ?? '');
    setObsModalVisible(true);
  };

  const handleSaveObs = async () => {
    setSavingObs(true);
    try {
      await updateObservaciones(pedidoId, { observaciones: obsText.trim() || null });
      await fetchPedido();
      setObsModalVisible(false);
    } finally {
      setSavingObs(false);
    }
  };

  const handleEnviarCocina = async () => {
    setEnviando(true);
    try {
      await enviarACocina(pedidoId);
      navigation.navigate('DrawerRoot', { screen: SCREENS.WAITER });
    } catch {
      setEnviando(false);
    }
  };

  const hasItems = (pedido?.detalles?.length ?? 0) > 0;

  // tarjeta de producto
  const renderProducto = ({ item }) => {
    const qty = quantityMap[item.id] ?? 0;
    const catId = getProductCategory(item.nombre);
    const catColor = getCategoryColor(catId);
    const catLabel = CATEGORIES.find((c) => c.id === catId)?.label;

    return (
      <View style={styles.productWrap}>
        <ProductCard
          name={item.nombre}
          price={Number(item.precio)}
          category={catLabel}
          categoryColor={catColor}
          imageUri={item.imagen_url ?? undefined}
          quantity={qty}
          onAdd={isPendiente && !addingId ? () => handleAgregar(item) : undefined}
          onRemove={isPendiente ? () => handleRemoveProduct(item.id) : undefined}
          disabled={!isPendiente || (!!addingId && addingId !== item.id)}
          style={styles.productCard}
        />
        {addingId === item.id && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="small" color={colors.primary} />
          </View>
        )}
      </View>
    );
  };

  const listHeader = (
    <View>
      {/* productos del pedido */}
      {loadingPedido ? (
        <AppLoader size="sm" />
      ) : errorPedido ? (
        <AppErrorState subtitle="No se pudo cargar el pedido" onRetry={fetchPedido} />
      ) : (
        <View>
          {/* aviso de bloqueo */}
          {!isPendiente && pedido && (
            <View style={styles.lockBanner}>
              <AppText variant="body2" color={colors.warning} style={styles.lockText}>
                Pedido en {pedido.estado} — no se puede editar
              </AppText>
            </View>
          )}

          {/* lista de items */}
          {hasItems ? (
            <View>
              <View style={styles.sectionHeader}>
                <AppText variant="overline" color={colors.textSecondary}>
                  PRODUCTOS EN EL PEDIDO
                </AppText>
              </View>
              {pedido?.detalles?.map((d) => (
                <OrderItem
                  key={d.id}
                  detalle={d}
                  onDelete={() => handleEliminar(d.id)}
                  deleting={deletingId === d.id}
                  readOnly={!isPendiente}
                />
              ))}
              <View style={styles.totalRow}>
                <AppText variant="label" color={colors.textSecondary}>Total acumulado</AppText>
                <AppText variant="h3" color={colors.primary}>{fmt(pedido.total)}</AppText>
              </View>
            </View>
          ) : (
            <View style={styles.emptyItems}>
              <AppText variant="body2" color={colors.textDisabled}>
                Sin productos aún
              </AppText>
            </View>
          )}
        </View>
      )}

      {/* catalogo */}
      {isPendiente && (
        <View>
          <View style={[styles.sectionHeader, { marginTop: spacing.sm }]}>
            <AppText variant="overline" color={colors.textSecondary}>
              CATÁLOGO
            </AppText>
          </View>
          <CategoryChips active={activeCategory} onSelect={setActiveCategory} />
        </View>
      )}
      {isPendiente && loadingProductos && <AppLoader size="sm" />}
    </View>
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title={`Mesa ${mesa?.num_mesa ?? ''}`}
        subtitle={pedido ? `Pedido #${pedido.id}` : 'Cargando...'}
        onLeftPress={() => navigation.goBack()}
        rightActions={[
          { icon: 'refresh', label: 'Actualizar', onPress: fetchPedido },
        ]}
      />

      {/* barra de estado */}
      {pedido && !loadingPedido && (
        <StatusBar pedido={pedido} elapsed={elapsed} />
      )}

      {isPendiente ? (
        <FlatList
          data={loadingProductos ? [] : filteredProducts}
          keyExtractor={(item) => String(item.id)}
          numColumns={layout.gridCols}
          key={`grid-${layout.gridCols}`}
          ListHeaderComponent={listHeader}
          renderItem={renderProducto}
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          columnWrapperStyle={layout.gridCols > 1 ? styles.row : undefined}
        />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        >
          {listHeader}
        </ScrollView>
      )}

      {/* barra flotante */}
      {isPendiente && hasItems && !loadingPedido && (
        <View style={styles.enviarBar}>
          <View style={styles.enviarInfo}>
            <AppText variant="caption" color={colors.textSecondary}>
              {pedido?.detalles?.length} producto{pedido?.detalles?.length !== 1 ? 's' : ''}
            </AppText>
            <AppText variant="h4" color={colors.primary}>
              {fmt(pedido?.total ?? 0)}
            </AppText>
          </View>
          <View style={styles.enviarActions}>
            <TouchableOpacity style={styles.obsBtn} onPress={handleOpenObs} activeOpacity={0.75}>
              <AppText variant="label" color={pedido?.observaciones ? colors.warning : colors.textSecondary} style={styles.obsBtnLabel}>
                {pedido?.observaciones ? 'Obs ✓' : '+ Obs'}
              </AppText>
            </TouchableOpacity>
            <AppButton
              label="Enviar a cocina"
              onPress={handleEnviarCocina}
              loading={enviando}
              size="md"
              style={styles.enviarBtn}
            />
          </View>
        </View>
      )}

      {/* modal de observaciones */}
      <AppModal
        visible={obsModalVisible}
        onClose={() => !savingObs && setObsModalVisible(false)}
        title="Observaciones del pedido"
        footer={
          <AppButton
            label="Guardar"
            onPress={handleSaveObs}
            loading={savingObs}
            fullWidth
            size="lg"
          />
        }
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={120}>
          <AppText variant="body2" color={colors.textSecondary} style={{ marginBottom: spacing.sm }}>
            Anotaciones especiales para cocina (alergias, sin sal, etc.)
          </AppText>
          <TextInput
            style={styles.obsInput}
            value={obsText}
            onChangeText={setObsText}
            multiline
            numberOfLines={4}
            placeholder="Ej: sin cebolla, alergia al gluten..."
            placeholderTextColor={colors.textDisabled}
            editable={!savingObs}
          />
        </KeyboardAvoidingView>
      </AppModal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: spacing.xxl + 80,
  },
  lockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.warning + '14',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
    borderBottomColor: colors.warning + '30',
  },
  lockText: {
    flex: 1,
  },
  sectionHeader: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.primarySurface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  emptyItems: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  // grid de productos
  row: {
    paddingHorizontal: spacing.md,
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  productWrap: {
    flex: 1,
    position: 'relative',
  },
  productCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadows.xs,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.surface + 'CC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  // barra de enviar
  enviarBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...shadows.lg,
  },
  enviarInfo: {
    gap: 2,
  },
  enviarActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  obsBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  obsBtnLabel: {
    fontSize: 12,
  },
  enviarBtn: {
    flexShrink: 0,
  },
  obsInput: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: spacing.md,
    fontSize: 15,
    color: colors.textPrimary,
    minHeight: 100,
    textAlignVertical: 'top',
  },
});
