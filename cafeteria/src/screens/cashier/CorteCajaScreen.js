import React, { useCallback, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { previewCorte, getCortes, createCorte } from '../../api/cortesCaja';
import {
  AppHeader,
  AppText,
  AppButton,
  AppLoader,
  AppErrorState,
  AppConfirmDialog,
  AppToast,
} from '../../components/common';
import { useAuth } from '../../context/AuthContext';
import { useDrawer } from '../../context/DrawerContext';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const fmt = (v) => `$${Number(v).toFixed(2)}`;
const todayStr = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function MetricRow({ label, value, highlight, large }) {
  return (
    <View style={[rowStyles.row, highlight && rowStyles.rowHighlight]}>
      <AppText variant={large ? 'label' : 'body2'} color={highlight ? colors.primary : colors.textSecondary}>
        {label}
      </AppText>
      <AppText variant={large ? 'h3' : 'label'} color={highlight ? colors.primary : colors.textPrimary}>
        {value}
      </AppText>
    </View>
  );
}

const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs + 2,
  },
  rowHighlight: {
    paddingVertical: spacing.sm,
    marginTop: spacing.xs,
  },
});

function CorteCard({ corte }) {
  return (
    <View style={styles.historyCard}>
      <View style={styles.historyHeader}>
        <AppText variant="label">{corte.fecha_inicio} — {corte.fecha_fin}</AppText>
        <AppText variant="label" color={corte.ganancia >= 0 ? colors.success : colors.error}>
          {fmt(corte.ganancia)}
        </AppText>
      </View>
      <View style={styles.historyMeta}>
        <AppText variant="caption" color={colors.textSecondary}>
          Ventas {fmt(corte.ventas_total)} · Gastos {fmt(corte.gastos_total)} · {corte.pedidos_atendidos} pedidos
        </AppText>
      </View>
    </View>
  );
}

export default function CorteCajaScreen() {
  const { user } = useAuth();
  const { open } = useDrawer();
  const [preview, setPreview] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmSave, setConfirmSave] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', variant: 'success' });

  const showToast = (message, variant = 'success') => {
    setToast({ visible: true, message, variant });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
  };

  const fetchAll = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    const today = todayStr();
    try {
      const [prev, hist] = await Promise.all([
        previewCorte({ desde: today, hasta: today }),
        getCortes(),
      ]);
      setPreview(prev);
      setHistorial(hist);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchAll(); }, [fetchAll]));

  const handleRefresh = () => { setRefreshing(true); fetchAll(true); };

  const handleGuardar = async () => {
    if (!preview || saving) return;
    setSaving(true);
    try {
      const today = todayStr();
      await createCorte({ fecha_inicio: today, fecha_fin: today, id_usuario: user.id });
      showToast('Corte de caja guardado correctamente');
      await fetchAll(true);
    } catch {
      showToast('No se pudo guardar el corte. Intenta de nuevo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title="Corte de Caja"
        subtitle={user ? `${user.nombre} ${user.apellido_paterno}` : undefined}
        leftIcon="menu"
        onLeftPress={open}
        rightActions={[
          { icon: 'refresh', label: 'Actualizar', onPress: () => fetchAll() },
        ]}
      />

      {loading ? (
        <AppLoader message="Calculando corte..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo conectar al servidor" onRetry={fetchAll} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} colors={[colors.primary]} tintColor={colors.primary} />
          }
        >
          {/* vista previa del dia */}
          <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
            RESUMEN DEL DÍA — {todayStr()}
          </AppText>

          {preview && (
            <View style={styles.card}>
              <MetricRow label="Ventas" value={fmt(preview.ventas_total)} />
              <MetricRow label="Gastos" value={fmt(preview.gastos_total)} />
              <View style={styles.divider} />
              <MetricRow label="Ganancia" value={fmt(preview.ganancia)} highlight large />
              <View style={styles.divider} />
              <MetricRow label="Pedidos atendidos" value={String(preview.pedidos_atendidos)} />
              <MetricRow label="Efectivo" value={fmt(preview.efectivo)} />
              <MetricRow label="Tarjeta" value={fmt(preview.tarjeta)} />
              <MetricRow label="Transferencia" value={fmt(preview.transferencia)} />
            </View>
          )}

          <AppButton
            label="Guardar corte del día"
            onPress={() => setConfirmSave(true)}
            loading={saving}
            disabled={!preview}
            fullWidth
            size="lg"
            style={styles.saveBtn}
          />

          {/* Historial */}
          {historial.length > 0 && (
            <>
              <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
                HISTORIAL
              </AppText>
              {historial.slice().reverse().map((c) => (
                <CorteCard key={c.id} corte={c} />
              ))}
            </>
          )}
        </ScrollView>
      )}

      <AppConfirmDialog
        visible={confirmSave}
        title="Guardar corte de caja"
        message={`¿Guardar el corte del día ${todayStr()}? Esta acción registrará el resumen de ventas y gastos del día.`}
        confirmLabel="Guardar"
        cancelLabel="Cancelar"
        loading={saving}
        onCancel={() => !saving && setConfirmSave(false)}
        onConfirm={() => { setConfirmSave(false); handleGuardar(); }}
      />

      <AppToast message={toast.message} visible={toast.visible} variant={toast.variant} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.md },
  sectionLabel: { marginTop: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    ...shadows.xs,
  },
  divider: { height: 1, backgroundColor: colors.divider, marginVertical: spacing.xs },
  saveBtn: { marginTop: spacing.xs },
  historyCard: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
    ...shadows.xs,
  },
  historyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  historyMeta: {},
});
