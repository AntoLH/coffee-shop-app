import React, { useState } from 'react';
import {
  View,
  TextInput,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { loginApi } from '../../api/auth';
import { useAuth } from '../../context/AuthContext';
import { AppButton, AppText } from '../../components/common';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

// logo igual que en splash
const logo = require('../../../assets/logo.png');

export default function LoginScreen() {
  const { login } = useAuth();
  const [codigo, setCodigo] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [secure, setSecure] = useState(true);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!codigo.trim() || !contrasena.trim()) {
      setError('Ingresa tu código y contraseña.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const userData = await loginApi(codigo.trim(), contrasena);
      login(userData);
    } catch (err) {
      if (err?.response?.status === 401) {
        setError('Código o contraseña incorrectos.');
      } else {
        setError('No se pudo conectar al servidor. Intenta de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.primary} />

      {/* parte de arriba con logo */}
      <View style={styles.hero}>
        <Image source={logo} style={styles.logo} resizeMode="contain" />
        <AppText variant="body2" color={colors.textInverse + '80'}>
          Sistema de gestión
        </AppText>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.kvWrapper}
      >
        <ScrollView
          contentContainerStyle={styles.formContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.formCard}>
            <View style={styles.formHandle} />

            <AppText variant="h4" style={styles.formTitle}>Iniciar sesión</AppText>
            <AppText variant="body2" color={colors.textSecondary} style={styles.formSubtitle}>
              Ingresa tus credenciales de acceso
            </AppText>

            <View style={styles.fields}>
              <View style={styles.fieldWrap}>
                <AppText style={styles.fieldLabel}>Código de empleado</AppText>
                <TextInput
                  value={codigo}
                  onChangeText={setCodigo}
                  placeholder="Ej. MES001"
                  placeholderTextColor={colors.textDisabled}
                  autoCapitalize="none"
                  style={styles.input}
                />
              </View>

              <View style={styles.fieldWrap}>
                <AppText style={styles.fieldLabel}>Contraseña</AppText>
                <View style={styles.passwordRow}>
                  <TextInput
                    value={contrasena}
                    onChangeText={setContrasena}
                    placeholder="••••••••"
                    placeholderTextColor={colors.textDisabled}
                    secureTextEntry={secure}
                    style={[styles.input, styles.passwordInput]}
                  />
                  <TouchableOpacity onPress={() => setSecure((v) => !v)} style={styles.toggleBtn}>
                    <AppText style={styles.toggleText}>{secure ? 'Ver' : 'Ocultar'}</AppText>
                  </TouchableOpacity>
                </View>
              </View>
            </View>

            {error ? (
              <View style={styles.errorBanner}>
                <AppText variant="body2" color={colors.error}>{error}</AppText>
              </View>
            ) : null}

            <AppButton
              label="Ingresar"
              onPress={handleLogin}
              loading={loading}
              fullWidth
              size="lg"
              style={styles.loginBtn}
            />
          </View>

          <AppText variant="caption" color={colors.textDisabled} style={styles.version}>
            Segundo Parcial • Cafetería{'\n'}Demo: MES001 · COC001 · CAJ001 (contraseña 1234)
          </AppText>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.primary,
  },
  hero: {
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingBottom: spacing.lg,
    paddingTop: spacing.xxl,
    gap: spacing.sm,
  },
  logo: { width: 90, height: 90 },
  kvWrapper: { flex: 1 },
  formContent: { flexGrow: 1 },
  formCard: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xxl,
    borderTopRightRadius: borderRadius.xxl,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.xl,
    flex: 1,
    ...shadows.xl,
  },
  formHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    alignSelf: 'center',
    marginBottom: spacing.lg,
  },
  formTitle: {
    color: colors.textPrimary,
    marginBottom: spacing.xs,
  },
  formSubtitle: { marginBottom: spacing.xl },
  fields: { gap: spacing.md, marginBottom: spacing.md },
  fieldWrap: { gap: spacing.xs },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.surface,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
  },
  passwordInput: {
    flex: 1,
    borderWidth: 0,
    paddingHorizontal: 0,
    borderRadius: 0,
  },
  toggleBtn: { paddingLeft: spacing.sm },
  toggleText: { fontSize: 12, color: colors.primary, fontWeight: '600' },
  errorBanner: {
    backgroundColor: colors.error + '12',
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  loginBtn: { marginTop: spacing.sm },
  version: {
    textAlign: 'center',
    paddingVertical: spacing.lg,
    backgroundColor: colors.surface,
  },
});
