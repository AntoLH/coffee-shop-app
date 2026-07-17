import React from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText } from '../../components/common';
import { AdminShell } from '../../components/layout';
import { SCREENS } from '../../constants';
import { useAuth } from '../../context/AuthContext';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const TIPO_LABEL = { 1: 'Administrador', 2: 'Mesero', 3: 'Cocinero', 4: 'Cajero' };

function InfoRow({ label, value }) {
  return (
    <View style={styles.infoRow}>
      <AppText variant="caption" color={colors.textSecondary}>{label}</AppText>
      <AppText variant="label" color={colors.textPrimary}>{value}</AppText>
    </View>
  );
}

export default function SettingsScreen({ navigation }) {
  const { user, logout } = useAuth();

  return (
    <AdminShell title="Configuración" navigation={navigation} currentRoute={SCREENS.SETTINGS}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
          SESIÓN ACTIVA
        </AppText>
        <View style={styles.card}>
          <View style={styles.avatar}>
            <AppText style={styles.avatarText}>
              {(user?.nombre?.[0] ?? '') + (user?.apellido_paterno?.[0] ?? '')}
            </AppText>
          </View>
          <InfoRow label="Nombre" value={`${user?.nombre ?? ''} ${user?.apellido_paterno ?? ''} ${user?.apellido_materno ?? ''}`} />
          <View style={styles.divider} />
          <InfoRow label="Código de empleado" value={user?.codigo_empleado ?? '—'} />
          <View style={styles.divider} />
          <InfoRow label="Rol" value={TIPO_LABEL[user?.id_tipo_empleado] ?? user?.tipo_empleado ?? '—'} />
        </View>

        <AppText variant="overline" color={colors.textSecondary} style={styles.sectionLabel}>
          SISTEMA
        </AppText>
        <View style={styles.card}>
          <InfoRow label="Versión" value="1.0.0" />
          <View style={styles.divider} />
          <InfoRow label="Plataforma" value="Expo Go" />
        </View>

        <TouchableOpacity style={styles.logoutBtn} onPress={logout} activeOpacity={0.75}>
          <AppText style={styles.logoutText}>Cerrar sesión</AppText>
        </TouchableOpacity>
      </ScrollView>
    </AdminShell>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, gap: spacing.md, paddingBottom: spacing.xxl },
  sectionLabel: { marginTop: spacing.sm },
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.sm,
    ...shadows.xs,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primarySurface,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: spacing.xs,
  },
  avatarText: { fontSize: 22, fontWeight: '700', color: colors.primary },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.xs,
  },
  divider: { height: 1, backgroundColor: colors.divider },
  logoutBtn: {
    backgroundColor: colors.error + '12',
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.error + '30',
  },
  logoutText: { color: colors.error, fontWeight: '700', fontSize: 15 },
});
