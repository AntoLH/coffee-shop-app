import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getProductosAdmin } from '../../api/productos';
import { getIngredientes } from '../../api/ingredientes';
import { getRecetaProducto, deleteReceta, createReceta, updateReceta } from '../../api/recetas';
import {
  AppConfirmDialog,
  AppEmptyState,
  AppErrorState,
  AppLoader,
  AppText,
  AppToast,
} from '../../components/common';
import { AdminShell } from '../../components/layout';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { borderRadius, shadows, spacing } from '../../theme/spacing';

function ProductoCard({ item, selected, onPress }) {
  return (
    <TouchableOpacity
      style={[styles.prodCard, selected && styles.prodCardSelected]}
      onPress={() => onPress(item)}
      activeOpacity={0.8}
    >
      <AppText variant="label" numberOfLines={1}>{item.nombre}</AppText>
      <AppText variant="caption" color={colors.textSecondary}>{item.categoria ?? ''}</AppText>
    </TouchableOpacity>
  );
}

function RecetaLinea({ item, onDelete }) {
  return (
    <View style={styles.lineaRow}>
      <AppText style={{ flex: 1 }}>{item.nombre_ingrediente}</AppText>
      <AppText color={colors.textSecondary} style={styles.lineaCant}>
        {item.cantidad} {item.unidad ?? ''}
      </AppText>
      <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(item)}>
        <AppText>✕</AppText>
      </TouchableOpacity>
    </View>
  );
}

const EMPTY_LINEA = { id_ingrediente: '', cantidad: '' };

export default function RecetasScreen({ navigation }) {
  const [productos, setProductos] = useState([]);
  const [ingredientes, setIngredientes] = useState([]);
  const [selectedProducto, setSelectedProducto] = useState(null);
  const [recetas, setRecetas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingReceta, setLoadingReceta] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [linea, setLinea] = useState(EMPTY_LINEA);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [ingPickerOpen, setIngPickerOpen] = useState(false);

  const showToast = (msg, variant = 'success') => {
    setToast({ message: msg, variant });
    setTimeout(() => setToast(null), 2500);
  };

  const loadBase = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const [prods, ings] = await Promise.all([getProductosAdmin(), getIngredientes()]);
      setProductos(prods);
      setIngredientes(ings);
    } catch {
      setError('Error al cargar datos');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadReceta = async (producto) => {
    setSelectedProducto(producto);
    setLoadingReceta(true);
    try {
      const data = await getRecetaProducto(producto.id);
      setRecetas(data);
    } catch {
      setRecetas([]);
    } finally {
      setLoadingReceta(false);
    }
  };

  useFocusEffect(useCallback(() => { loadBase(); }, []));

  const ingNombre = ingredientes.find((i) => String(i.id) === linea.id_ingrediente)?.nombre ?? 'Seleccionar';

  const handleAddLinea = async () => {
    if (!linea.id_ingrediente || !linea.cantidad || !selectedProducto) return;
    setSaving(true);
    try {
      await createReceta({
        id_producto: selectedProducto.id,
        id_ingrediente: parseInt(linea.id_ingrediente),
        cantidad: parseFloat(linea.cantidad),
      });
      showToast('Ingrediente agregado a receta');
      setModalVisible(false);
      setLinea(EMPTY_LINEA);
      await loadReceta(selectedProducto);
    } catch {
      showToast('Error al agregar', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteReceta(confirmDelete.id);
      showToast('Línea eliminada');
      setConfirmDelete(null);
      await loadReceta(selectedProducto);
    } catch {
      showToast('Error al eliminar', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AppLoader />;
  if (error) return <AppErrorState message={error} onRetry={() => loadBase()} />;

  return (
    <AdminShell title="Recetas" navigation={navigation} currentRoute={SCREENS.RECETAS}>
      <View style={styles.body}>
        {/* lista de productos */}
        <View style={styles.leftPanel}>
          <AppText variant="caption" style={styles.panelTitle}>Productos</AppText>
          <FlatList
            data={productos}
            keyExtractor={(i) => String(i.id)}
            renderItem={({ item }) => (
              <ProductoCard
                item={item}
                selected={selectedProducto?.id === item.id}
                onPress={loadReceta}
              />
            )}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => loadBase(true)} />}
          />
        </View>

        {/* receta del producto seleccionado */}
        <View style={styles.rightPanel}>
          {selectedProducto ? (
            <>
              <View style={styles.rightHeader}>
                <AppText variant="label" numberOfLines={1} style={{ flex: 1 }}>
                  {selectedProducto.nombre}
                </AppText>
                <TouchableOpacity style={styles.addLineaBtn} onPress={() => setModalVisible(true)}>
                  <AppText style={{ color: '#fff', fontSize: 12 }}>+ Agregar</AppText>
                </TouchableOpacity>
              </View>

              {loadingReceta ? (
                <AppLoader />
              ) : recetas.length === 0 ? (
                <AppEmptyState message="Sin ingredientes" />
              ) : (
                <ScrollView>
                  {recetas.map((r) => (
                    <RecetaLinea key={r.id} item={r} onDelete={setConfirmDelete} />
                  ))}
                </ScrollView>
              )}
            </>
          ) : (
            <View style={styles.placeholder}>
              <AppText color={colors.textDisabled}>Selecciona un producto</AppText>
            </View>
          )}
        </View>
      </View>

      {/* modal agregar ingrediente */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <AppText variant="heading" style={styles.modalTitle}>Agregar ingrediente</AppText>

            <AppText variant="caption" style={styles.label}>Ingrediente</AppText>
            <TouchableOpacity style={styles.picker} onPress={() => setIngPickerOpen(true)}>
              <AppText color={linea.id_ingrediente ? colors.text : colors.textDisabled}>
                {ingNombre}
              </AppText>
            </TouchableOpacity>

            <AppText variant="caption" style={styles.label}>Cantidad por porción</AppText>
            <TextInput
              style={styles.input}
              placeholder="Ej: 15"
              placeholderTextColor={colors.textDisabled}
              keyboardType="decimal-pad"
              value={linea.cantidad}
              onChangeText={(v) => setLinea((l) => ({ ...l, cantidad: v }))}
            />

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setModalVisible(false)}
              >
                <AppText color={colors.textSecondary}>Cancelar</AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnOk]}
                onPress={handleAddLinea}
                disabled={saving}
              >
                <AppText color="#fff">{saving ? 'Guardando...' : 'Agregar'}</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* picker ingredientes */}
      <Modal visible={ingPickerOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, { maxHeight: '70%' }]}>
            <AppText variant="heading" style={styles.modalTitle}>Ingrediente</AppText>
            <ScrollView>
              {ingredientes.map((ing) => (
                <TouchableOpacity
                  key={ing.id}
                  style={styles.pickerRow}
                  onPress={() => { setLinea((l) => ({ ...l, id_ingrediente: String(ing.id) })); setIngPickerOpen(false); }}
                >
                  <AppText>{ing.nombre}</AppText>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity
              style={[styles.modalBtn, styles.modalBtnCancel, { marginTop: spacing.md }]}
              onPress={() => setIngPickerOpen(false)}
            >
              <AppText color={colors.textSecondary}>Cancelar</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <AppConfirmDialog
        visible={!!confirmDelete}
        title="Quitar ingrediente"
        message={`¿Quitar "${confirmDelete?.nombre_ingrediente}" de la receta?`}
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete(null)}
      />

      {toast && <AppToast message={toast.message} variant={toast.variant} />}
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  body: { flex: 1, flexDirection: 'row' },
  leftPanel: {
    width: 150,
    borderRightWidth: 1,
    borderRightColor: colors.border,
    padding: spacing.sm,
  },
  panelTitle: {
    color: colors.textSecondary,
    marginBottom: spacing.sm,
    textTransform: 'uppercase',
    fontSize: 10,
  },
  prodCard: {
    padding: spacing.sm,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.xs,
    backgroundColor: colors.surface,
  },
  prodCardSelected: { backgroundColor: colors.primary + '20', borderLeftWidth: 3, borderLeftColor: colors.primary },
  rightPanel: { flex: 1, padding: spacing.md },
  rightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  addLineaBtn: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    marginLeft: spacing.sm,
  },
  lineaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    marginBottom: spacing.xs,
    ...shadows.sm,
  },
  lineaCant: { marginRight: spacing.sm },
  placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  iconBtn: { padding: spacing.xs },
  modalBg: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  modalCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  modalTitle: { marginBottom: spacing.md },
  label: { color: colors.textSecondary, marginBottom: 2, marginTop: spacing.sm },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    color: colors.text,
  },
  picker: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
  },
  pickerRow: {
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  modalBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  modalBtnCancel: { backgroundColor: colors.background },
  modalBtnOk: { backgroundColor: colors.primary },
});
