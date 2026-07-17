import React, { useCallback, useState } from 'react';
import {
  FlatList,
  Modal,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import {
  createIngrediente,
  deleteIngrediente,
  getIngredientes,
  updateIngrediente,
} from '../../api/ingredientes';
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

function IngredienteRow({ item, onEdit, onDelete }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowDot} />
      <AppText style={styles.rowNombre}>{item.nombre}</AppText>
      <TouchableOpacity style={styles.iconBtn} onPress={() => onEdit(item)}>
        <AppText>✎</AppText>
      </TouchableOpacity>
      <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(item)}>
        <AppText>✕</AppText>
      </TouchableOpacity>
    </View>
  );
}

const EMPTY_FORM = { nombre: '' };

export default function IngredientesScreen({ navigation }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null); // null = nuevo
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = (message, variant = 'success') => {
    setToast({ message, variant });
    setTimeout(() => setToast(null), 2500);
  };

  const load = async (refresh = false) => {
    refresh ? setRefreshing(true) : setLoading(true);
    setError(null);
    try {
      const data = await getIngredientes();
      setItems(data);
    } catch {
      setError('No se pudieron cargar los ingredientes');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(useCallback(() => { load(); }, []));

  const openNew = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ nombre: item.nombre });
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!form.nombre.trim()) return;
    setSaving(true);
    try {
      if (editing) {
        await updateIngrediente(editing.id, { nombre: form.nombre.trim() });
        showToast('Ingrediente actualizado');
      } else {
        await createIngrediente({ nombre: form.nombre.trim() });
        showToast('Ingrediente creado');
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
      await deleteIngrediente(confirmDelete.id);
      showToast('Ingrediente eliminado');
      setConfirmDelete(null);
      load(true);
    } catch {
      showToast('Error al eliminar', 'error');
    } finally {
      setDeleting(false);
    }
  };

  if (loading) return <AppLoader />;
  if (error) return <AppErrorState message={error} onRetry={() => load()} />;

  return (
    <AdminShell title="Ingredientes" navigation={navigation} currentRoute={SCREENS.INGREDIENTES}>
      <TouchableOpacity style={styles.addBtn} onPress={openNew} activeOpacity={0.8}>
        <AppText style={styles.addBtnText}>+ Nuevo ingrediente</AppText>
      </TouchableOpacity>

      <FlatList
        data={items}
        keyExtractor={(i) => String(i.id)}
        renderItem={({ item }) => (
          <IngredienteRow item={item} onEdit={openEdit} onDelete={setConfirmDelete} />
        )}
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        ListEmptyComponent={<AppEmptyState message="Sin ingredientes registrados" />}
      />

      {/* modal para crear/editar */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalBg}>
          <View style={styles.modalCard}>
            <AppText variant="heading" style={styles.modalTitle}>
              {editing ? 'Editar ingrediente' : 'Nuevo ingrediente'}
            </AppText>
            <TextInput
              style={styles.input}
              placeholder="Nombre del ingrediente"
              placeholderTextColor={colors.textDisabled}
              value={form.nombre}
              onChangeText={(v) => setForm({ nombre: v })}
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnCancel]}
                onPress={() => setModalVisible(false)}
              >
                <AppText color={colors.textSecondary}>Cancelar</AppText>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalBtn, styles.modalBtnOk, !form.nombre.trim() && styles.btnDisabled]}
                onPress={handleSave}
                disabled={saving || !form.nombre.trim()}
              >
                <AppText color="#fff">{saving ? 'Guardando...' : 'Guardar'}</AppText>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <AppConfirmDialog
        visible={!!confirmDelete}
        title="Eliminar ingrediente"
        message={`¿Eliminar "${confirmDelete?.nombre}"?`}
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
  rowDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary,
    marginRight: spacing.sm,
  },
  rowNombre: { flex: 1 },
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
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    padding: spacing.sm,
    color: colors.text,
    marginBottom: spacing.md,
  },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
  modalBtn: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  modalBtnCancel: { backgroundColor: colors.background },
  modalBtnOk: { backgroundColor: colors.primary },
  btnDisabled: { opacity: 0.4 },
});
