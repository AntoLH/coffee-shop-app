import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { getPedidosListos, cobrar } from '../../api/caja';
import { getMetodosPago } from '../../api/metodosPago';
import {
  AppHeader,
  AppLoader,
  AppErrorState,
  AppText,
  AppButton,
  AppModal,
  AppEmptyState,
  AppToast,
} from '../../components/common';
import { OrderCard } from '../../components/domain';
import { useAuth } from '../../context/AuthContext';
import { useDrawer } from '../../context/DrawerContext';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const fmt = (value) => `$${Number(value).toFixed(2)}`;

function FinancialRow({ label, value, large, highlight }) {
  return (
    <View style={[finStyles.row, highlight && finStyles.rowHighlight]}>
      <AppText
        variant={large ? 'label' : 'body2'}
        color={highlight ? colors.primary : colors.textSecondary}
      >
        {label}
      </AppText>
      <AppText
        variant={large ? 'h3' : 'body2'}
        color={highlight ? colors.primary : colors.textPrimary}
        style={large && finStyles.largeValue}
      >
        {value}
      </AppText>
    </View>
  );
}

const finStyles = StyleSheet.create({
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
  largeValue: {
    fontWeight: '800',
  },
});

export default function CashierScreen() {
  const { user } = useAuth();
  const { open } = useDrawer();
  const [pedidos, setPedidos] = useState([]);
  const [metodosPago, setMetodosPago] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [selectedPedido, setSelectedPedido] = useState(null);
  const [selectedMetodo, setSelectedMetodo] = useState(null);
  const [efectivoStr, setEfectivoStr] = useState('');
  const [cobrando, setCobrando] = useState(false);
  const efectivoRef = useRef(null);
  const [toast, setToast] = useState({ visible: false, message: '', variant: 'success' });

  const showToast = (message, variant = 'success') => {
    setToast({ visible: true, message, variant });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
  };

  const fetchPedidos = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const data = await getPedidosListos();
      setPedidos(data);
    } catch (e) {
      setError(e);
    } finally {
      if (!silent) setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchPedidos(); }, [fetchPedidos]));

  const handleRefresh = useCallback(() => {
    setRefreshing(true);
    fetchPedidos(true);
  }, [fetchPedidos]);

  useEffect(() => {
    getMetodosPago().then(setMetodosPago).catch(() => {});
  }, []);

  const handleOpenModal = useCallback((pedido) => {
    setSelectedPedido(pedido);
    setSelectedMetodo(null);
    setEfectivoStr('');
  }, []);

  const handleCloseModal = useCallback(() => {
    if (cobrando) return;
    setSelectedPedido(null);
    setSelectedMetodo(null);
    setEfectivoStr('');
  }, [cobrando]);

  const handleSelectMetodo = (m) => {
    setSelectedMetodo(m);
    setEfectivoStr('');
    if (m.metodo === 'Efectivo') {
      setTimeout(() => efectivoRef.current?.focus(), 200);
    }
  };

  // calculos
  const totalNumeric = Number(selectedPedido?.total ?? 0);
  const subtotal = totalNumeric > 0 ? totalNumeric / 1.16 : 0;
  const iva = totalNumeric - subtotal;
  const isEfectivo = selectedMetodo?.metodo === 'Efectivo';
  const recibido = parseFloat(efectivoStr || '0');
  const cambio = recibido - totalNumeric;
  const insuficiente = isEfectivo && efectivoStr !== '' && recibido < totalNumeric;
  const canConfirm =
    !!selectedMetodo &&
    !cobrando &&
    (!isEfectivo || (efectivoStr !== '' && cambio >= 0));

  const handleCobrar = async () => {
    if (!canConfirm) return;
    setCobrando(true);
    try {
      await cobrar(selectedPedido.id, { id_metodo_pago: selectedMetodo.id });
      handleCloseModal();
      showToast('Cobro registrado exitosamente');
      await fetchPedidos();
    } catch {
      showToast('No se pudo registrar el cobro. Intenta de nuevo.', 'error');
    } finally {
      setCobrando(false);
    }
  };

  const renderPedido = ({ item }) => (
    <OrderCard
      orderId={item.id}
      tableNumber={item.num_mesa}
      items={item.detalles.map((d) => ({ name: d.nombre_producto, quantity: d.cantidad }))}
      status="listo"
      createdAt={item.hora}
      total={item.total}
      onPress={() => handleOpenModal(item)}
      style={styles.orderCard}
    />
  );

  return (
    <View style={styles.container}>
      <AppHeader
        title="Caja"
        subtitle={user ? `${user.nombre} ${user.apellido_paterno}` : undefined}
        leftIcon="menu"
        onLeftPress={open}
      />

      {loading ? (
        <AppLoader message="Cargando pedidos..." />
      ) : error ? (
        <AppErrorState subtitle="No se pudo conectar al servidor" onRetry={fetchPedidos} />
      ) : pedidos.length === 0 ? (
        <AppEmptyState
          icon="cash-register"
          iconColor={colors.textDisabled}
          title="Sin pedidos listos"
          subtitle="Cuando cocina marque un pedido como listo aparecerá aquí"
          actionLabel="Actualizar"
          onAction={fetchPedidos}
        />
      ) : (
        <FlatList
          data={pedidos}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderPedido}
          contentContainerStyle={styles.list}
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

      {/* modal de cobro */}
      <AppModal
        visible={!!selectedPedido}
        onClose={handleCloseModal}
        title={selectedPedido ? `Mesa ${selectedPedido.num_mesa} — Cobrar` : ''}
        footer={
          <View style={styles.footerWrap}>
            {insuficiente && (
              <View style={styles.alertRow}>
                <AppText variant="caption" color={colors.error}>
                  Monto insuficiente — faltan {fmt(totalNumeric - recibido)}
                </AppText>
              </View>
            )}
            <AppButton
              label="Confirmar cobro"
              icon="cash-check"
              onPress={handleCobrar}
              loading={cobrando}
              disabled={!canConfirm}
              fullWidth
              size="lg"
            />
          </View>
        }
      >
        {selectedPedido && (
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            keyboardVerticalOffset={120}
          >
            {/* productos del pedido */}
            <View style={styles.itemsSection}>
              <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
                DETALLE DEL PEDIDO
              </AppText>
              {selectedPedido.detalles.map((d) => (
                <View key={d.id} style={styles.detalleRow}>
                  <View style={styles.detalleLeft}>
                    <AppText variant="body2" numberOfLines={1} style={styles.detalleName}>
                      {d.nombre_producto}
                    </AppText>
                    <AppText variant="caption" color={colors.textSecondary}>
                      {d.cantidad} × {fmt(d.subtotal / d.cantidad)}
                    </AppText>
                  </View>
                  <AppText variant="label" color={colors.textPrimary}>
                    {fmt(d.subtotal)}
                  </AppText>
                </View>
              ))}
            </View>

            {/* desglose */}
            <View style={styles.financeSection}>
              <FinancialRow label="Subtotal (sin IVA)" value={fmt(subtotal)} />
              <FinancialRow label="IVA 16%" value={fmt(iva)} />
              <View style={styles.divider} />
              <FinancialRow label="Total" value={fmt(totalNumeric)} large highlight />
            </View>

            {/* metodos de pago */}
            <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
              MÉTODO DE PAGO
            </AppText>
            <View style={styles.metodos}>
              {metodosPago.map((m) => {
                const selected = selectedMetodo?.id === m.id;
                return (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.metodoCard, selected && styles.metodoCardSelected]}
                    onPress={() => handleSelectMetodo(m)}
                    disabled={cobrando}
                    activeOpacity={0.75}
                  >
                    <AppText
                      variant="label"
                      color={selected ? colors.textInverse : colors.textPrimary}
                      style={styles.metodoLabel}
                    >
                      {m.metodo}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* efectivo recibido */}
            {isEfectivo && (
              <View style={styles.cashSection}>
                <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
                  EFECTIVO RECIBIDO
                </AppText>

                {/* chips de billetes */}
                <View style={styles.denomRow}>
                  {[50, 100, 200, 500].map((d) => {
                    const isActive = efectivoStr === String(d);
                    return (
                      <TouchableOpacity
                        key={d}
                        style={[styles.denomChip, isActive && styles.denomChipActive]}
                        onPress={() => setEfectivoStr(String(d))}
                        disabled={cobrando}
                        activeOpacity={0.75}
                      >
                        <AppText
                          variant="label"
                          style={{ color: isActive ? colors.textInverse : colors.primary }}
                        >
                          ${d}
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                <View style={[styles.cashInputWrap, insuficiente && styles.cashInputError]}>
                  <AppText variant="label" color={colors.textSecondary} style={styles.cashCurrency}>
                    $
                  </AppText>
                  <TextInput
                    ref={efectivoRef}
                    style={styles.cashInput}
                    value={efectivoStr}
                    onChangeText={setEfectivoStr}
                    keyboardType="decimal-pad"
                    placeholder="0.00"
                    placeholderTextColor={colors.textDisabled}
                    returnKeyType="done"
                    editable={!cobrando}
                  />
                </View>

                {efectivoStr !== '' && !insuficiente && (
                  <View style={styles.cambioRow}>
                    <AppText variant="label" color={colors.textSecondary}>Cambio</AppText>
                    <AppText variant="h3" color={colors.success} style={styles.cambioValue}>
                      {fmt(cambio)}
                    </AppText>
                  </View>
                )}
              </View>
            )}
          </KeyboardAvoidingView>
        )}
      </AppModal>

      <AppToast message={toast.message} visible={toast.visible} variant={toast.variant} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  list: {
    padding: spacing.md,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  orderCard: {},
  footerWrap: {
    gap: spacing.sm,
  },
  alertRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.error + '10',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  // contenido del modal
  sectionLabel: {
    marginBottom: spacing.sm,
    marginTop: spacing.md,
  },
  itemsSection: {
    backgroundColor: colors.surfaceAlt,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    gap: spacing.xs,
    marginBottom: spacing.xs,
  },
  detalleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs + 1,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  detalleLeft: {
    flex: 1,
    marginRight: spacing.sm,
    gap: 1,
  },
  detalleName: {
    color: colors.textPrimary,
  },
  financeSection: {
    backgroundColor: colors.primarySurface,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  metodos: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  metodoCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: borderRadius.lg,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    gap: spacing.xs,
    ...shadows.xs,
  },
  metodoCardSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
    ...shadows.md,
  },
  metodoLabel: {
    textAlign: 'center',
    fontSize: 12,
  },
  cashSection: {
    marginTop: spacing.xs,
  },
  denomRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  denomChip: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.primary + '40',
    backgroundColor: colors.primarySurface,
  },
  denomChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  cashInputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    height: 56,
    gap: spacing.xs,
  },
  cashInputError: {
    borderColor: colors.error,
    backgroundColor: colors.error + '08',
  },
  cashCurrency: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.textSecondary,
  },
  cashInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    padding: 0,
  },
  cambioRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    backgroundColor: colors.success + '10',
    borderRadius: borderRadius.md,
  },
  cambioValue: {
    fontWeight: '800',
  },
});
