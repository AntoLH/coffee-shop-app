import React, { useCallback, useState } from 'react';
import {
  FlatList,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getGastos, createGasto, updateGasto, deleteGasto } from '../../api/gastos';
import {
  AppHeader,
  AppText,
  AppButton,
  AppLoader,
  AppErrorState,
  AppEmptyState,
  AppModal,
  AppConfirmDialog,
  AppToast,
} from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { useDrawer } from '../../context/DrawerContext';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const CATEGORIAS = ['Ingredientes', 'Suministros', 'Servicios', 'Nómina', 'Otro'];

const fmt = (v) => `$${Number(v).toFixed(2)}`;

const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const EMPTY_FORM = { concepto: '', categoria: CATEGORIAS[0], monto: '', fecha: todayStr(), observaciones: '' };

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function GastoRow({ item, onEdit, onDelete }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowMain}>
        <View style={styles.rowLeft}>
          <AppText variant="label" numberOfLines={1}>{item.concepto}</AppText>
          <View style={styles.rowMeta}>
            <View style={styles.catChip}>
              <AppText variant="caption" color={colors.textSecondary}>{item.categoria}</AppText>
            </View>
            <AppText variant="caption" color={colors.textDisabled}>{item.fecha}</AppText>
          </View>
          {item.observaciones ? (
            <AppText variant="caption" color={colors.textDisabled} numberOfLines={1}>
              {item.observaciones}
            </AppText>
          ) : null}
        </View>
        <AppText variant="h4" color={colors.accent}>{fmt(item.monto)}</AppText>
      </View>
      <View style={styles.rowActions}>
        <TouchableOpacity style={styles.actionBtn} onPress={() => onEdit(item)} activeOpacity={0.7}>
          <AppText variant="caption" color={colors.primary}>Editar</AppText>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, styles.actionBtnDanger]} onPress={() => onDelete(item)} activeOpacity={0.7}>
          <AppText variant="caption" color={colors.error}>Eliminar</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function GastosScreen() {
  const { user } = useAuth();
  const { open } = useDrawer();
  const [gastos, setGastos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formErrors, setFormErrors] = useState({});
  const [saving, setSaving] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [toast, setToast] = useState({ visible: false, message: '', variant: 'success' });

  const showToast = (message, variant = 'success') => {
    setToast({ visible: true, message, variant });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
  };

  const fetchGastos = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getGastos();
      setGastos(data);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchGastos(); }, [fetchGastos]));

  const handleRefresh = () => { setRefreshing(true); fetchGastos(true); };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormErrors({});
    setModalVisible(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({
      concepto: item.concepto,
      categoria: item.categoria,
      monto: String(Number(item.monto).toFixed(2)),
      fecha: item.fecha,
      observaciones: item.observaciones ?? '',
    });
    setFormErrors({});
    setModalVisible(true);
  };

  const validate = () => {
    const errs = {};
    if (!form.concepto.trim()) errs.concepto = 'El concepto es obligatorio';
    const n = parseFloat(form.monto);
    if (!form.monto || isNaN(n) || n <= 0) errs.monto = 'Ingresa un monto mayor a 0';
    if (!DATE_RE.test(form.fecha)) errs.fecha = 'Formato: AAAA-MM-DD (ej. 2026-07-01)';
    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        concepto: form.concepto.trim(),
        categoria: form.categoria,
        monto: parseFloat(form.monto),
        fecha: form.fecha,
        observaciones: form.observaciones.trim() || null,
        id_usuario: user.id,
      };
      if (editing) {
        await updateGasto(editing.id, payload);
        showToast('Gasto actualizado');
      } else {
        await createGasto(payload);
        showToast('Gasto registrado');
      }
      setModalVisible(false);
      await fetchGastos(true);
    } catch {
      showToast('No se pudo guardar el gasto. Intenta de nuevo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteGasto(confirmDelete.id);
      setConfirmDelete(null);
      showToast('Gasto eliminado');
      await fetchGastos(true);
    } catch {
      setConfirmDelete(null);
      showToast('No se pudo eliminar el gasto.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const total = gastos.reduce((sum, g) => sum + Number(g.monto), 0);

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (formErrors[key]) setFormErrors((e) => ({ ...e, [key]: undefined }));
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Gastos"
        subtitle={user ? `${user.nombre} ${user.apellido_paterno}` : undefined}
        leftIcon="menu"
        onLeftPress={open}
        rightActions={[
          { icon: 'plus', label: 'Nuevo', onPress: openCreate },
        ]}
      />

      {!loading && !error && gastos.length > 0 && (
        <View style={styles.totalBanner}>
          <AppText variant="body2" color={colors.textSecondary}>Total del período</AppText>
          <AppText variant="h3" color={colors.accent}>{fmt(total)}</AppText>
        </View>
      )}

      {loading ? (
        <AppLoader message="Cargando gastos..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo conectar al servidor" onRetry={fetchGastos} />
      ) : gastos.length === 0 ? (
        <AppEmptyState
          icon="receipt"
          iconColor={colors.textDisabled}
          title="Sin gastos registrados"
          subtitle="Toca + para registrar un gasto"
          actionLabel="Nuevo gasto"
          onAction={openCreate}
        />
      ) : (
        <FlatList
          data={gastos}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <GastoRow
              item={item}
              onEdit={openEdit}
              onDelete={setConfirmDelete}
            />
          )}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[colors.primary]} tintColor={colors.primary} />
          }
        />
      )}

      {/* modal crear/editar */}
      <AppModal
        visible={modalVisible}
        onClose={() => !saving && setModalVisible(false)}
        title={editing ? 'Editar gasto' : 'Nuevo gasto'}
        footer={
          <AppButton
            label={saving ? 'Guardando...' : 'Guardar'}
            onPress={handleSave}
            loading={saving}
            fullWidth
            size="lg"
          />
        }
      >
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} keyboardVerticalOffset={120}>
          <AppText variant="overline" color={colors.textSecondary} style={styles.label}>CONCEPTO</AppText>
          <TextInput
            style={[styles.input, formErrors.concepto && styles.inputError]}
            value={form.concepto}
            onChangeText={(v) => setField('concepto', v)}
            placeholder="Descripción del gasto"
            placeholderTextColor={colors.textDisabled}
            editable={!saving}
          />
          {formErrors.concepto ? (
            <AppText variant="caption" color={colors.error} style={styles.errorText}>{formErrors.concepto}</AppText>
          ) : null}

          <AppText variant="overline" color={colors.textSecondary} style={styles.label}>CATEGORÍA</AppText>
          <View style={styles.chips}>
            {CATEGORIAS.map((cat) => (
              <TouchableOpacity
                key={cat}
                style={[styles.chip, form.categoria === cat && styles.chipActive]}
                onPress={() => setField('categoria', cat)}
                disabled={saving}
                activeOpacity={0.75}
              >
                <AppText variant="caption" color={form.categoria === cat ? colors.textInverse : colors.textPrimary}>
                  {cat}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>

          <AppText variant="overline" color={colors.textSecondary} style={styles.label}>MONTO</AppText>
          <View style={[styles.montoWrap, formErrors.monto && styles.inputError]}>
            <AppText style={styles.peso}>$</AppText>
            <TextInput
              style={styles.montoInput}
              value={form.monto}
              onChangeText={(v) => setField('monto', v)}
              keyboardType="decimal-pad"
              placeholder="0.00"
              placeholderTextColor={colors.textDisabled}
              editable={!saving}
            />
          </View>
          {formErrors.monto ? (
            <AppText variant="caption" color={colors.error} style={styles.errorText}>{formErrors.monto}</AppText>
          ) : null}

          <AppText variant="overline" color={colors.textSecondary} style={styles.label}>FECHA (AAAA-MM-DD)</AppText>
          <TextInput
            style={[styles.input, formErrors.fecha && styles.inputError]}
            value={form.fecha}
            onChangeText={(v) => setField('fecha', v)}
            placeholder="2026-01-01"
            placeholderTextColor={colors.textDisabled}
            editable={!saving}
          />
          {formErrors.fecha ? (
            <AppText variant="caption" color={colors.error} style={styles.errorText}>{formErrors.fecha}</AppText>
          ) : null}

          <AppText variant="overline" color={colors.textSecondary} style={styles.label}>OBSERVACIONES (opcional)</AppText>
          <TextInput
            style={[styles.input, styles.multiline]}
            value={form.observaciones}
            onChangeText={(v) => setField('observaciones', v)}
            placeholder="Notas adicionales..."
            placeholderTextColor={colors.textDisabled}
            multiline
            numberOfLines={3}
            textAlignVertical="top"
            editable={!saving}
          />
        </KeyboardAvoidingView>
      </AppModal>

      <AppConfirmDialog
        visible={!!confirmDelete}
        title="Eliminar gasto"
        message={`¿Eliminar el gasto "${confirmDelete?.concepto}"? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="danger"
        loading={deleting}
        onCancel={() => !deleting && setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <AppToast message={toast.message} visible={toast.visible} variant={toast.variant} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  totalBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
    ...shadows.xs,
  },
  list: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  row: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    overflow: 'hidden',
    ...shadows.xs,
  },
  rowMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: spacing.md,
    gap: spacing.sm,
  },
  rowLeft: { flex: 1, gap: spacing.xs },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  catChip: {
    backgroundColor: colors.primarySurface,
    borderRadius: borderRadius.round,
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
  },
  rowActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  actionBtn: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
  },
  actionBtnDanger: {
    borderLeftWidth: 1,
    borderLeftColor: colors.divider,
  },
  // formulario
  label: { marginTop: spacing.md, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 15,
    color: colors.textPrimary,
  },
  inputError: { borderColor: colors.error },
  errorText: { marginTop: 3 },
  multiline: { minHeight: 72, textAlignVertical: 'top', paddingTop: spacing.sm },
  montoWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 52,
  },
  peso: { fontSize: 20, fontWeight: '700', color: colors.textSecondary, marginRight: spacing.xs },
  montoInput: { flex: 1, fontSize: 22, fontWeight: '700', color: colors.textPrimary, padding: 0 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: {
    paddingHorizontal: spacing.sm + 2,
    paddingVertical: spacing.xs + 1,
    borderRadius: borderRadius.round,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
});
