import React, { useCallback, useState } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getUsuarios, deleteUsuario, updateUsuario } from '../../api/usuarios';
import {
  AppText,
  AppLoader,
  AppErrorState,
  AppEmptyState,
  AppConfirmDialog,
  AppToast,
} from '../../components/common';
import { AdminShell } from '../../components/layout';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const TIPO_LABEL = { 1: 'Administrador', 2: 'Mesero', 3: 'Cocinero', 4: 'Cajero' };
const TIPO_COLOR = {
  1: colors.primary,
  2: colors.info,
  3: colors.warning,
  4: colors.success,
};

function UsuarioRow({ item, onEdit, onToggle, onDelete }) {
  const color = TIPO_COLOR[item.id_tipo_empleado] ?? colors.textSecondary;
  return (
    <View style={[styles.row, !item.activo && styles.rowInactivo]}>
      <View style={styles.avatar}>
        <AppText style={[styles.avatarText, { color }]}>
          {(item.nombre[0] ?? '') + (item.apellido_paterno[0] ?? '')}
        </AppText>
      </View>
      <View style={styles.rowInfo}>
        <AppText variant="label" numberOfLines={1}>
          {item.nombre} {item.apellido_paterno} {item.apellido_materno}
        </AppText>
        <View style={styles.rowMeta}>
          <View style={[styles.roleBadge, { backgroundColor: color + '20' }]}>
            <AppText variant="caption" style={{ color }}>
              {TIPO_LABEL[item.id_tipo_empleado] ?? item.tipo_empleado_nombre}
            </AppText>
          </View>
          <AppText variant="caption" color={colors.textDisabled}>{item.codigo_empleado}</AppText>
        </View>
        {!item.activo && (
          <AppText variant="caption" color={colors.error}>Inactivo</AppText>
        )}
      </View>
      <View style={styles.rowActions}>
        <TouchableOpacity style={styles.iconBtn} onPress={() => onEdit(item)} activeOpacity={0.7}>
          <AppText style={styles.iconBtnText}>✎</AppText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.toggleBtn} onPress={() => onToggle(item)} activeOpacity={0.7}>
          <AppText variant="caption" style={styles.toggleBtnText}>{item.activo ? 'Bloquear' : 'Activar'}</AppText>
        </TouchableOpacity>
        <TouchableOpacity style={styles.iconBtn} onPress={() => onDelete(item)} activeOpacity={0.7}>
          <AppText style={styles.iconBtnText}>✕</AppText>
        </TouchableOpacity>
      </View>
    </View>
  );
}

export default function UsersScreen() {
  const navigation = useNavigation();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [confirmToggle, setConfirmToggle] = useState(null);
  const [toggling, setToggling] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', variant: 'success' });

  const showToast = (message, variant = 'success') => {
    setToast({ visible: true, message, variant });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
  };

  const fetchUsuarios = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getUsuarios();
      setUsuarios(data);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchUsuarios(); }, [fetchUsuarios]));

  const handleRefresh = () => { setRefreshing(true); fetchUsuarios(true); };

  const handleConfirmToggle = async () => {
    if (!confirmToggle) return;
    setToggling(true);
    try {
      await updateUsuario(confirmToggle.id, { activo: !confirmToggle.activo });
      setConfirmToggle(null);
      showToast(confirmToggle.activo ? 'Usuario desactivado' : 'Usuario activado');
      await fetchUsuarios(true);
    } catch {
      setConfirmToggle(null);
      showToast('No se pudo actualizar el usuario.', 'error');
    } finally {
      setToggling(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteUsuario(confirmDelete.id);
      setConfirmDelete(null);
      showToast('Usuario eliminado');
      await fetchUsuarios(true);
    } catch {
      setConfirmDelete(null);
      showToast('No se pudo eliminar el usuario.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AdminShell
      title="Usuarios"
      navigation={navigation}
      currentRoute={SCREENS.USERS}
      headerRightActions={[
        { icon: 'plus', label: 'Nuevo', onPress: () => navigation.navigate(SCREENS.USUARIO_FORM) },
      ]}
    >
      {loading ? (
        <AppLoader message="Cargando usuarios..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo conectar al servidor" onRetry={fetchUsuarios} />
      ) : usuarios.length === 0 ? (
        <AppEmptyState
          icon="account-group"
          iconColor={colors.textDisabled}
          title="Sin usuarios"
          subtitle="Toca + para crear el primer usuario"
          actionLabel="Nuevo usuario"
          onAction={() => navigation.navigate(SCREENS.USUARIO_FORM)}
        />
      ) : (
        <FlatList
          data={usuarios}
          keyExtractor={(item) => String(item.id)}
          renderItem={({ item }) => (
            <UsuarioRow
              item={item}
              onEdit={(u) => navigation.navigate(SCREENS.USUARIO_FORM, { usuario: u })}
              onToggle={setConfirmToggle}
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

      <AppConfirmDialog
        visible={!!confirmToggle}
        title={confirmToggle?.activo ? 'Desactivar usuario' : 'Activar usuario'}
        message={
          confirmToggle?.activo
            ? `¿Desactivar a ${confirmToggle?.nombre} ${confirmToggle?.apellido_paterno}? No podrá iniciar sesión hasta que sea reactivado.`
            : `¿Activar a ${confirmToggle?.nombre} ${confirmToggle?.apellido_paterno}?`
        }
        confirmLabel={confirmToggle?.activo ? 'Desactivar' : 'Activar'}
        cancelLabel="Cancelar"
        variant={confirmToggle?.activo ? 'danger' : 'default'}
        loading={toggling}
        onCancel={() => !toggling && setConfirmToggle(null)}
        onConfirm={handleConfirmToggle}
      />

      <AppConfirmDialog
        visible={!!confirmDelete}
        title="Eliminar usuario"
        message={`¿Eliminar a ${confirmDelete?.nombre} ${confirmDelete?.apellido_paterno}? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="danger"
        loading={deleting}
        onCancel={() => !deleting && setConfirmDelete(null)}
        onConfirm={handleConfirmDelete}
      />

      <AppToast message={toast.message} visible={toast.visible} variant={toast.variant} />
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  list: { padding: spacing.md, gap: spacing.sm, paddingBottom: spacing.xxl },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.xs,
  },
  rowInactivo: { opacity: 0.6 },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  avatarText: { fontSize: 16, fontWeight: '700' },
  rowInfo: { flex: 1, gap: spacing.xs },
  rowMeta: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  roleBadge: {
    paddingHorizontal: spacing.xs + 2,
    paddingVertical: 1,
    borderRadius: borderRadius.round,
  },
  rowActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  iconBtn: { padding: spacing.xs },
  iconBtnText: { fontSize: 18 },
  toggleBtn: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
  },
  toggleBtnText: { color: colors.textSecondary, fontWeight: '600' },
});
