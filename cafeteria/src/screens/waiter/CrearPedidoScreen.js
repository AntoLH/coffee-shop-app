import React, { useState } from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import { crearPedido } from '../../api/pedidos';
import { useAuth } from '../../context/AuthContext';
import { SCREENS } from '../../constants';
import { AppHeader, AppInput, AppButton, AppText } from '../../components/common';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

export default function CrearPedidoScreen({ navigation, route }) {
  const { mesa } = route.params ?? {};
  const { user } = useAuth();

  const [nombreCliente, setNombreCliente] = useState('');
  const [observaciones, setObservaciones] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCrear = async () => {
    if (!nombreCliente.trim()) {
      setError('El nombre del cliente es requerido.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const pedido = await crearPedido({
        id_mesa: mesa.id,
        nombre_cliente: nombreCliente.trim(),
        id_usuario: user.id,
        observaciones: observaciones.trim() || null,
      });
      navigation.replace(SCREENS.PEDIDO_DETALLE, { pedidoId: pedido.id, mesa });
    } catch {
      setError('No se pudo crear el pedido. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={`Mesa ${mesa?.num_mesa}`}
        subtitle="Nuevo pedido"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.banner}>
          <AppText variant="body2" color={colors.info} style={styles.bannerText}>
            Ingresa los datos del cliente para iniciar el pedido en la mesa {mesa?.num_mesa}.
          </AppText>
        </View>

        <View style={styles.form}>
          <AppInput
            label="Nombre del cliente *"
            value={nombreCliente}
            onChangeText={setNombreCliente}
            placeholder="Ej. Juan García"
            autoCapitalize="words"
            autoFocus
            returnKeyType="next"
            onSubmitEditing={handleCrear}
            error={error && !nombreCliente.trim() ? error : undefined}
          />

          <AppInput
            label="Observaciones"
            value={observaciones}
            onChangeText={setObservaciones}
            placeholder="Alergias, preferencias, etc."
            multiline
            numberOfLines={3}
            helperText="Opcional"
            returnKeyType="done"
          />
        </View>

        {error && nombreCliente.trim() ? (
          <View style={styles.errorBanner}>
            <AppText variant="body2" color={colors.error}>{error}</AppText>
          </View>
        ) : null}

        <AppButton
          label="Iniciar pedido"
          onPress={handleCrear}
          loading={loading}
          fullWidth
          size="lg"
          style={styles.submit}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scroll: { padding: spacing.xl, paddingBottom: spacing.xxl },
  banner: {
    backgroundColor: colors.info + '10',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.xl,
  },
  bannerText: { flex: 1 },
  form: { gap: spacing.md, marginBottom: spacing.lg },
  errorBanner: {
    backgroundColor: colors.error + '12',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  submit: { marginTop: spacing.sm },
});
