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
import { createEntrada, deleteEntrada, getInventario, updateEntrada } from '../../api/inventarioCrud';
import { getIngredientes } from '../../api/ingredientes';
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

// unidades hardcoded igual que el seed, evita un request extra
const UNIDADES = [
  { id: 1, unidad: 'g' },
  { id: 2, unidad: 'kg' },
  { id: 3, unidad: 'ml' },
  { id: 4, unidad: 'L' },
  { id: 5, unidad: 'pza' },
  { id: 6, unidad: 'taza' },
  { id: 7, unidad: 'sobre' },
];

const EMPTY_FORM = {
  id_ingrediente: '',
  cantidad_producto: '',
  fecha_entrada: '',
  fecha_caducidad: '',
  id_unidad_medida: '',
};

function EntradaRow({ item, onEdit, onDelete }) {
  const caducidad = item.fecha_caducidad ? item.fecha_caducidad.slice(0, 10) : '—';
  return (
    <View style={styles.row}>
      <View style={styles.rowInfo}>
        <AppText variant="label">{item.nombre_ingrediente}</AppText>
        <AppText variant="caption" color={colors.textSecondary}>
          {item.cantidad_producto} {item.unidad} · Cad: {caducidad}
        </AppText>
      </View>
      <TouchableOpacity style={styles.iconBtn} onPress={() => onEdit(item)}>
        <AppText>✎</AppText>
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(item)}>
        <AppText>✕</AppText>
      </TouchableOpacity>
    </View>
  );
}

export default function InventarioCrudScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [ingredientes, setIngredientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);
  const [ingPickerOpen, setIngPickerOpen] = useState(false);
  const [uniPickerOpen, setUniPickerOpen] = useState(false);

  const showToast = (msg, variant = 'success') => {
    setToast({ message: msg, variant });
    setTimeout(() => setToast(null), 2500);
  };

  const load = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const [inv, ing] = await Promise.all([getInventario(), getIngredientes()]);
      setItems(inv);
      setIngredientes(ing);
    } catch {
      setError('Error al cargar inventario');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const setField = (key, val) => setForm((f) => ({ ...f, [key]: val }));

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      id_ingrediente: String(item.id_ingrediente),
      cantidad_producto: String(item.cantidad_producto),
      fecha_entrada: item.fecha_entrada?.slice(0, 10) ?? '',
      fecha_caducidad: item.fecha_caducidad?.slice(0, 10) ?? '',
      id_unidad_medida: String(item.id_unidad_medida),
    });
    setModalVisible(true);
  };

  const isValid = () =>
    form.id_ingrediente &&
    form.cantidad_producto &&
    form.fecha_entrada &&
    form.fecha_caducidad &&
    form.id_unidad_medida;

  const handleSave = async () => {
    if (!isValid()) return;
    setSaving(true);
    const payload = {
      id_ingrediente: parseInt(form.id_ingrediente),
      cantidad_producto: parseFloat(form.cantidad_producto),
      fecha_entrada: form.fecha_entrada,
      fecha_caducidad: form.fecha_caducidad,
      id_unidad_medida: parseInt(form.id_unidad_medida),
    };
    try {
      if (editing) {
        await updateEntrada(editing.id, payload);
        showToast('Entrada actualizada');
      } else {
        await createEntrada(payload);
        showToast('Entrada registrada');
      }
      setModalVisible(false);
      load(true);
    } catch {
      showToast('Error al guardar', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteEntrada(confirmDelete.id);
      showToast('Entrada eliminada');
      setConfirmDelete(null);
      load(true);
    } catch {
      showToast('Error al eliminar', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const ingNombre = ingredientes.find((i) => String(i.id) === form.id_ingrediente)?.nombre ?? 'Seleccionar ingrediente';
  const uniNombre = UNIDADES.find((u) => String(u.id) === form.id_unidad_medida)?.unidad ?? 'Seleccionar unidad';

  if (loading) return <AppLoader />;
  if (error) return <AppErrorState message={error} onRetry={() => load()} />;

  return (
    <AdminShell title="Inventario" navigation={navigation} currentRoute={SCREENS.INVENTARIO_CRUD}>
      <TouchableOpacity style={styles.addBtn} onPress={openNew} activeOpacity={0.8}>
        <AppText style={styles.addBtnText}>+ Nueva entrada</AppText>
      </TouchableOpacity>

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <EntradaRow item={item} onEdit={openEdit} onDelete={setConfirmDelete} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        ListEmptyComponent={<AppEmptyState message="Sin entradas en inventario" />}
      />

      {/* modal formulario */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <AppText variant="heading" style={styles.modalTitle}>
                {editing ? 'Editar entrada' : 'Nueva entrada'}
              </AppText>

              {/* picker ingrediente */}
              <AppText variant="caption" style={styles.label}>Ingrediente</AppText>
              <TouchableOpacity style={styles.picker} onPress={() => setIngPickerOpen(true)}>
                <AppText color={form.id_ingrediente ? colors.text : colors.textDisabled}>
                  {ingNombre}
                </AppText>
              </TouchableOpacity>

              <AppText variant="caption" style={styles.label}>Cantidad</AppText>
              <TextInput
                style={styles.input}
                placeholder="Ej: 500"
                placeholderTextColor={colors.textDisabled}
                keyboardType="decimal-pad"
                value={form.cantidad_producto}
                onChangeText={(v) => setField('cantidad_producto', v)}
              />

              <AppText variant="caption" style={styles.label}>Fecha entrada (YYYY-MM-DD)</AppText>
              <TextInput
                style={styles.input}
                placeholder="2026-01-15"
                placeholderTextColor={colors.textDisabled}
                value={form.fecha_entrada}
                onChangeText={(v) => setField('fecha_entrada', v)}
              />

              <AppText variant="caption" style={styles.label}>Fecha caducidad (YYYY-MM-DD)</AppText>
              <TextInput
                style={styles.input}
                placeholder="2026-12-31"
                placeholderTextColor={colors.textDisabled}
                value={form.fecha_caducidad}
                onChangeText={(v) => setField('fecha_caducidad', v)}
              />

              {/* picker unidad */}
              <AppText variant="caption" style={styles.label}>Unidad de medida</AppText>
              <TouchableOpacity style={styles.picker} onPress={() => setUniPickerOpen(true)}>
                <AppText color={form.id_unidad_medida ? colors.text : colors.textDisabled}>
                  {uniNombre}
                </AppText>
              </TouchableOpacity>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalBtnCancel]}
                  onPress={() => setModalVisible(false)}
                >
                  <AppText color={colors.textSecondary}>Cancelar</AppText>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalBtn, styles.modalBtnOk, !isValid() && styles.btnDisabled]}
                  onPress={handleSave}
                  disabled={saving || !isValid()}
                >
                  <AppText color="#fff">{saving ? 'Guardando...' : 'Guardar'}</AppText>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* picker ingredientes */}
      <Modal visible={ingPickerOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, styles.pickerCard]}>
            <AppText variant="heading" style={styles.modalTitle}>Seleccionar ingrediente</AppText>
            <ScrollView>
              {ingredientes.map((ing) => (
                <TouchableOpacity
                  key={ing.id}
                  style={styles.pickerRow}
                  onPress={() => { setField('id_ingrediente', String(ing.id)); setIngPickerOpen(false); }}
                >
                  <AppText>{ing.nombre}</AppText>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={[styles.modalBtn, styles.modalBtnCancel, { marginTop: spacing.md }]} onPress={() => setIngPickerOpen(false)}>
              <AppText color={colors.textSecondary}>Cancelar</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* picker unidades */}
      <Modal visible={uniPickerOpen} transparent animationType="slide">
        <View style={styles.modalBg}>
          <View style={[styles.modalCard, styles.pickerCard]}>
            <AppText variant="heading" style={styles.modalTitle}>Seleccionar unidad</AppText>
            {UNIDADES.map((u) => (
              <TouchableOpacity
                key={u.id}
                style={styles.pickerRow}
                onPress={() => { setField('id_unidad_medida', String(u.id)); setUniPickerOpen(false); }}
              >
                <AppText>{u.unidad}</AppText>
              </TouchableOpacity>
            ))}
            <TouchableOpacity style={[styles.modalBtn, styles.modalBtnCancel, { marginTop: spacing.md }]} onPress={() => setUniPickerOpen(false)}>
              <AppText color={colors.textSecondary}>Cancelar</AppText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <AppConfirmDialog
        visible={!!confirmDelete}
        title="Eliminar entrada"
        message={`¿Eliminar la entrada de "${confirmDelete?.nombre_ingrediente}"?`}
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
  addBtn: {
    margin: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    alignItems: 'center',
  },
  addBtnText: { color: '#fff', fontWeight: '600' },
  list: { paddingHorizontal: spacing.md, paddingBottom: spacing.lg },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.sm,
    ...shadows.sm,
  },
  rowInfo: { flex: 1 },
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
    maxHeight: '80%',
  },
  pickerCard: { maxHeight: '70%' },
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
  btnDisabled: { opacity: 0.4 },
});
