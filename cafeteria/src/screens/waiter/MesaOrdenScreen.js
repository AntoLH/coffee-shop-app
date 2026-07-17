import React from 'react';
import { View, StyleSheet } from 'react-native';
import { AppHeader, AppText, AppButton } from '../../components/common';
import { SCREENS } from '../../constants';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

export default function MesaOrdenScreen({ navigation, route }) {
  const { mesa, pedidoActivo } = route.params ?? {};
  const tieneOrdenActiva = !!pedidoActivo;

  const statusColor = tieneOrdenActiva ? colors.warning : colors.success;
  const statusLabel = tieneOrdenActiva ? 'Mesa Ocupada' : 'Mesa Libre';

  const handlePress = () => {
    if (tieneOrdenActiva) {
      navigation.navigate(SCREENS.PEDIDO_DETALLE, { pedidoId: pedidoActivo.id, mesa });
    } else {
      navigation.navigate(SCREENS.CREAR_PEDIDO, { mesa });
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={`Mesa ${mesa?.num_mesa}`}
        subtitle={tieneOrdenActiva ? 'Pedido en curso' : 'Disponible'}
        onLeftPress={() => navigation.goBack()}
      />

      <View style={styles.content}>
        <View style={styles.statusCard}>
          <View style={[styles.numberRing, { borderColor: statusColor }]}>
            <AppText style={[styles.mesaNumber, { color: statusColor }]}>
              {mesa?.num_mesa}
            </AppText>
          </View>

          <View style={[styles.statusBadge, { backgroundColor: statusColor + '14' }]}>
            <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
            <AppText style={[styles.statusLabel, { color: statusColor }]}>
              {statusLabel}
            </AppText>
          </View>

          {tieneOrdenActiva && pedidoActivo?.nombre_cliente && (
            <AppText variant="body2" color={colors.textSecondary} style={styles.clientName}>
              {pedidoActivo.nombre_cliente}
            </AppText>
          )}
          {tieneOrdenActiva && (
            <AppText variant="caption" color={colors.textDisabled}>
              Pedido #{pedidoActivo?.id}
            </AppText>
          )}
        </View>

        <AppButton
          label={tieneOrdenActiva ? 'Continuar pedido' : 'Crear pedido'}
          variant={tieneOrdenActiva ? 'secondary' : 'primary'}
          size="lg"
          fullWidth
          onPress={handlePress}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: {
    flex: 1,
    padding: spacing.xl,
    justifyContent: 'space-between',
  },
  statusCard: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  numberRing: {
    width: 120,
    height: 120,
    borderRadius: 60,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  mesaNumber: {
    fontSize: 52,
    fontWeight: '800',
    lineHeight: 60,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: borderRadius.round,
    gap: 6,
    marginTop: spacing.xs,
  },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusLabel: { fontSize: 13, fontWeight: '700' },
  clientName: { marginTop: spacing.sm },
});
