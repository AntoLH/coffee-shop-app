import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { createUsuario, updateUsuario, cambiarContrasena } from '../../api/usuarios';
import {
  AppHeader,
  AppText,
  AppButton,
  AppModal,
  AppToast,
} from '../../components/common';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

const TIPOS = [
  { id: 1, label: 'Administrador' },
  { id: 2, label: 'Mesero' },
  { id: 3, label: 'Cocinero' },
  { id: 4, label: 'Cajero' },
];

const EMPTY_FORM = {
  codigo_empleado: '',
  nombre: '',
  apellido_paterno: '',
  apellido_materno: '',
  id_tipo_empleado: 2,
  contrasena: '',
};

function Field({ label, children }) {
  return (
    <View style={styles.fieldWrap}>
      <AppText variant="overline" color={colors.textSecondary} style={styles.fieldLabel}>
        {label}
      </AppText>
      {children}
    </View>
  );
}

export default function UsuarioFormScreen({ navigation, route }) {
  const usuario = route.params?.usuario ?? null;
  const isEdit = !!usuario;

  const [form, setForm] = useState(isEdit ? {
    codigo_empleado: usuario.codigo_empleado,
    nombre: usuario.nombre,
    apellido_paterno: usuario.apellido_paterno,
    apellido_materno: usuario.apellido_materno,
    id_tipo_empleado: usuario.id_tipo_empleado,
    contrasena: '',
  } : EMPTY_FORM);

  const [saving, setSaving] = useState(false);
  const [pwdModalVisible, setPwdModalVisible] = useState(false);
  const [newPwd, setNewPwd] = useState('');
  const [savingPwd, setSavingPwd] = useState(false);
  const [errors, setErrors] = useState({});
  const [toast, setToast] = useState({ visible: false, message: '', variant: 'success' });

  const showToast = (message, variant = 'success') => {
    setToast({ visible: true, message, variant });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
  };

  const setField = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (errors[key]) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const validate = () => {
    const errs = {};
    if (!form.codigo_empleado.trim()) errs.codigo_empleado = 'El código es obligatorio';
    if (!form.nombre.trim()) errs.nombre = 'El nombre es obligatorio';
    if (!form.apellido_paterno.trim()) errs.apellido_paterno = 'El apellido paterno es obligatorio';
    if (!form.apellido_materno.trim()) errs.apellido_materno = 'El apellido materno es obligatorio';
    if (!isEdit && form.contrasena.trim().length < 6) errs.contrasena = 'Mínimo 6 caracteres';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const isValid = form.codigo_empleado.trim() && form.nombre.trim() &&
    form.apellido_paterno.trim() && form.apellido_materno.trim() &&
    (isEdit || form.contrasena.trim().length >= 6);

  const handleSave = async () => {
    if (!validate() || saving) return;
    setSaving(true);
    try {
      if (isEdit) {
        await updateUsuario(usuario.id, {
          codigo_empleado: form.codigo_empleado.trim(),
          nombre: form.nombre.trim(),
          apellido_paterno: form.apellido_paterno.trim(),
          apellido_materno: form.apellido_materno.trim(),
          id_tipo_empleado: form.id_tipo_empleado,
        });
      } else {
        await createUsuario({
          codigo_empleado: form.codigo_empleado.trim(),
          nombre: form.nombre.trim(),
          apellido_paterno: form.apellido_paterno.trim(),
          apellido_materno: form.apellido_materno.trim(),
          id_tipo_empleado: form.id_tipo_empleado,
          contrasena: form.contrasena.trim(),
          activo: true,
        });
      }
      navigation.goBack();
    } catch {
      showToast('No se pudo guardar el usuario. Intenta de nuevo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCambiarPwd = async () => {
    if (newPwd.trim().length < 6 || savingPwd) return;
    setSavingPwd(true);
    try {
      await cambiarContrasena(usuario.id, { contrasena: newPwd.trim() });
      setPwdModalVisible(false);
      setNewPwd('');
      showToast('Contraseña actualizada');
    } catch {
      showToast('No se pudo cambiar la contraseña.', 'error');
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={isEdit ? 'Editar usuario' : 'Nuevo usuario'}
        onLeftPress={() => navigation.goBack()}
      />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Field label="CÓDIGO DE EMPLEADO">
            <TextInput
              style={[styles.input, errors.codigo_empleado && styles.inputError]}
              value={form.codigo_empleado}
              onChangeText={(v) => setField('codigo_empleado', v)}
              placeholder="EMP001"
              placeholderTextColor={colors.textDisabled}
              autoCapitalize="characters"
              editable={!saving}
            />
            {errors.codigo_empleado ? (
              <AppText variant="caption" color={colors.error} style={styles.errorText}>{errors.codigo_empleado}</AppText>
            ) : null}
          </Field>

          <Field label="NOMBRE">
            <TextInput
              style={[styles.input, errors.nombre && styles.inputError]}
              value={form.nombre}
              onChangeText={(v) => setField('nombre', v)}
              placeholder="Nombre(s)"
              placeholderTextColor={colors.textDisabled}
              editable={!saving}
            />
            {errors.nombre ? (
              <AppText variant="caption" color={colors.error} style={styles.errorText}>{errors.nombre}</AppText>
            ) : null}
          </Field>

          <Field label="APELLIDO PATERNO">
            <TextInput
              style={[styles.input, errors.apellido_paterno && styles.inputError]}
              value={form.apellido_paterno}
              onChangeText={(v) => setField('apellido_paterno', v)}
              placeholder="Apellido paterno"
              placeholderTextColor={colors.textDisabled}
              editable={!saving}
            />
            {errors.apellido_paterno ? (
              <AppText variant="caption" color={colors.error} style={styles.errorText}>{errors.apellido_paterno}</AppText>
            ) : null}
          </Field>

          <Field label="APELLIDO MATERNO">
            <TextInput
              style={[styles.input, errors.apellido_materno && styles.inputError]}
              value={form.apellido_materno}
              onChangeText={(v) => setField('apellido_materno', v)}
              placeholder="Apellido materno"
              placeholderTextColor={colors.textDisabled}
              editable={!saving}
            />
            {errors.apellido_materno ? (
              <AppText variant="caption" color={colors.error} style={styles.errorText}>{errors.apellido_materno}</AppText>
            ) : null}
          </Field>

          <Field label="ROL">
            <View style={styles.chips}>
              {TIPOS.map((t) => (
                <TouchableOpacity
                  key={t.id}
                  style={[styles.chip, form.id_tipo_empleado === t.id && styles.chipActive]}
                  onPress={() => setField('id_tipo_empleado', t.id)}
                  disabled={saving}
                  activeOpacity={0.75}
                >
                  <AppText
                    variant="caption"
                    color={form.id_tipo_empleado === t.id ? colors.textInverse : colors.textPrimary}
                  >
                    {t.label}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>
          </Field>

          {!isEdit && (
            <Field label="CONTRASEÑA (mínimo 6 caracteres)">
              <TextInput
                style={[styles.input, errors.contrasena && styles.inputError]}
                value={form.contrasena}
                onChangeText={(v) => setField('contrasena', v)}
                placeholder="Contraseña inicial"
                placeholderTextColor={colors.textDisabled}
                secureTextEntry
                editable={!saving}
              />
              {errors.contrasena ? (
                <AppText variant="caption" color={colors.error} style={styles.errorText}>{errors.contrasena}</AppText>
              ) : null}
            </Field>
          )}

          <AppButton
            label={saving ? 'Guardando...' : isEdit ? 'Guardar cambios' : 'Crear usuario'}
            onPress={handleSave}
            loading={saving}
            disabled={!isValid}
            fullWidth
            size="lg"
            style={styles.saveBtn}
          />

          {isEdit && (
            <AppButton
              label="Cambiar contraseña"
              variant="outline"
              onPress={() => setPwdModalVisible(true)}
              fullWidth
              size="lg"
              style={styles.pwdBtn}
            />
          )}
        </ScrollView>
      </KeyboardAvoidingView>

      {/* modal cambiar contrasena */}
      <AppModal
        visible={pwdModalVisible}
        onClose={() => !savingPwd && setPwdModalVisible(false)}
        title="Cambiar contraseña"
        footer={
          <AppButton
            label="Guardar contraseña"
            onPress={handleCambiarPwd}
            loading={savingPwd}
            disabled={newPwd.trim().length < 6}
            fullWidth
            size="lg"
          />
        }
      >
        <TextInput
          style={styles.input}
          value={newPwd}
          onChangeText={setNewPwd}
          placeholder="Mínimo 6 caracteres"
          placeholderTextColor={colors.textDisabled}
          secureTextEntry
          editable={!savingPwd}
        />
        {newPwd.length > 0 && newPwd.trim().length < 6 ? (
          <AppText variant="caption" color={colors.error} style={styles.errorText}>
            Mínimo 6 caracteres
          </AppText>
        ) : null}
      </AppModal>

      <AppToast message={toast.message} visible={toast.visible} variant={toast.variant} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.md, paddingBottom: spacing.xxl, gap: spacing.sm },
  fieldWrap: { gap: spacing.xs },
  fieldLabel: {},
  input: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    fontSize: 15,
    color: colors.textPrimary,
  },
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
  inputError: { borderColor: colors.error },
  errorText: { marginTop: 3 },
  saveBtn: { marginTop: spacing.md },
  pwdBtn: { marginTop: spacing.xs },
});
