import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProductosAdmin, toggleActivo } from '../../api/productos';
import { AppLoader, AppErrorState, AppText, AppEmptyState, AppSearchBar } from '../../components/common';
import { AdminShell } from '../../components/layout';
import { CATEGORIES, getCategoryColor } from '../../constants/categories';
import { SCREENS } from '../../constants/screens';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';
import env from '../../env';

const DEFAULT_IMAGE = require('../../../assets/images/products/default_product.png');

const CATEGORY_FILTERS = [{ id: '', label: 'Todos' }, ...CATEGORIES.filter((c) => c.id !== 'todos')];

function ProductThumb({ uri }) {
  const [error, setError] = useState(false);
  const fullUri = uri ? (uri.startsWith('http') ? uri : `${env.MEDIA_BASE}${uri}`) : null;

  if (fullUri && !error) {
    return (
      <Image
        source={{ uri: fullUri }}
        style={thumbStyles.image}
        resizeMode="cover"
        onError={() => setError(true)}
      />
    );
  }
  return <Image source={DEFAULT_IMAGE} style={thumbStyles.image} resizeMode="cover" />;
}

const thumbStyles = StyleSheet.create({
  image: { width: 56, height: 56, borderRadius: borderRadius.md },
});

function ProductRow({ item, onEdit, onToggle, onImagePress }) {
  const catColor = getCategoryColor(item.categoria ?? '');
  const [toggling, setToggling] = useState(false);

  const handleToggle = async (value) => {
    setToggling(true);
    try {
      await onToggle(item.id, value);
    } finally {
      setToggling(false);
    }
  };

  return (
    <View style={[rowStyles.card, !item.activo && rowStyles.inactive]}>
      <TouchableOpacity onPress={() => onImagePress(item)} style={rowStyles.thumb}>
        <ProductThumb uri={item.imagen_url} />
        <View style={rowStyles.cameraOverlay}>
          <AppText style={rowStyles.cameraIcon}>✎</AppText>
        </View>
      </TouchableOpacity>

      <View style={rowStyles.info}>
        <AppText variant="body1" numberOfLines={1} style={rowStyles.name}>{item.nombre}</AppText>
        {item.categoria ? (
          <AppText variant="caption" style={[rowStyles.cat, { color: catColor }]}>
            {item.categoria}
          </AppText>
        ) : null}
        <AppText variant="body2" style={rowStyles.price}>{`$${Number(item.precio).toFixed(2)}`}</AppText>
      </View>

      <View style={rowStyles.actions}>
        <View style={[rowStyles.badge, item.activo ? rowStyles.badgeActive : rowStyles.badgeOff]}>
          <AppText style={[rowStyles.badgeText, { color: item.activo ? colors.success : colors.textDisabled }]}>
            {item.activo ? 'Activo' : 'Inactivo'}
          </AppText>
        </View>
        <Switch
          value={item.activo}
          onValueChange={handleToggle}
          disabled={toggling}
          trackColor={{ false: colors.divider, true: colors.primary + '66' }}
          thumbColor={item.activo ? colors.primary : colors.textDisabled}
        />
        <TouchableOpacity onPress={() => onEdit(item)} style={rowStyles.editBtn}>
          <AppText style={rowStyles.editText}>Editar</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.xs,
  },
  inactive: { opacity: 0.6 },
  thumb: { position: 'relative' },
  cameraOverlay: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: colors.primary + 'CC',
    borderRadius: 8,
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraIcon: { fontSize: 10 },
  info: { flex: 1, gap: 2 },
  name: { color: colors.textPrimary, fontWeight: '600' },
  cat: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase' },
  price: { color: colors.primary, fontWeight: '700', marginTop: 2 },
  actions: { alignItems: 'flex-end', gap: spacing.xs },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: borderRadius.sm,
  },
  badgeActive: { backgroundColor: colors.success + '18' },
  badgeOff: { backgroundColor: colors.textDisabled + '18' },
  badgeText: { fontSize: 10, fontWeight: '700' },
  editBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: borderRadius.sm,
  },
  editText: { color: colors.textInverse, fontSize: 12, fontWeight: '600' },
});

export default function ProductosScreen({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState('');

  const fetch = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getProductosAdmin();
      setProductos(data);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetch(true);
  }, [fetch]);

  const handleToggle = useCallback(async (id, activo) => {
    try {
      const updated = await toggleActivo(id, activo);
      setProductos((prev) => prev.map((p) => (p.id === id ? updated : p)));
    } catch (_) {}
  }, []);

  const handleEdit = useCallback((item) => {
    navigation.navigate(SCREENS.PRODUCT_FORM, { producto: item });
  }, [navigation]);

  const handleImagePress = useCallback((item) => {
    navigation.navigate(SCREENS.PRODUCT_FORM, { producto: item, focusImage: true });
  }, [navigation]);

  const filtered = productos.filter((p) => {
    const matchSearch = !search || p.nombre.toLowerCase().includes(search.toLowerCase());
    const matchCat = !catFilter || (p.categoria ?? '').toLowerCase() === catFilter.toLowerCase();
    return matchSearch && matchCat;
  });

  return (
    <AdminShell
      title="Productos"
      subtitle={`${productos.length} productos`}
      navigation={navigation}
      currentRoute={SCREENS.PRODUCTS}
      headerRightActions={[{ icon: 'refresh', label: 'Actualizar', onPress: () => fetch() }]}
    >

      {/* buscador */}
      <View style={styles.searchWrap}>
        <AppSearchBar
          value={search}
          onChangeText={setSearch}
          placeholder="Buscar producto..."
        />
      </View>

      {/* filtro de categorias */}
      <FlatList
        horizontal
        data={CATEGORY_FILTERS}
        keyExtractor={(c) => c.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
        renderItem={({ item: c }) => (
          <TouchableOpacity
            style={[styles.chip, catFilter === c.id && styles.chipActive]}
            onPress={() => setCatFilter(catFilter === c.id ? '' : c.id)}
          >
            <AppText style={[styles.chipText, catFilter === c.id && styles.chipTextActive]}>
              {c.label}
            </AppText>
          </TouchableOpacity>
        )}
      />

      {loading ? (
        <AppLoader message="Cargando productos..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo cargar el catálogo" onRetry={() => fetch()} />
      ) : filtered.length === 0 ? (
        <AppEmptyState title="Sin resultados" subtitle="Intenta con otra búsqueda o categoría" />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(p) => String(p.id)}
          renderItem={({ item }) => (
            <ProductRow
              item={item}
              onEdit={handleEdit}
              onToggle={handleToggle}
              onImagePress={handleImagePress}
            />
          )}
          contentContainerStyle={styles.list}
          ItemSeparatorComponent={() => <View style={{ height: spacing.sm }} />}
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

      {/* boton flotante */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate(SCREENS.PRODUCT_FORM, { producto: null })}
      >
        <AppText style={styles.fabText}>+ Nuevo producto</AppText>
      </TouchableOpacity>
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchWrap: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: 4,
  },
  chipRow: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.xs,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 6,
    borderRadius: borderRadius.round,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.divider,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: { fontSize: 12, color: colors.textSecondary, fontWeight: '600' },
  chipTextActive: { color: colors.textInverse },
  list: {
    padding: spacing.md,
    paddingBottom: 100,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    alignSelf: 'center',
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.round,
    ...shadows.md,
  },
  fabText: { color: colors.textInverse, fontWeight: '700', fontSize: 15 },
});
