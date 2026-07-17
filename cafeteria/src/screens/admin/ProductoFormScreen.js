import React, { useEffect, useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { createProducto, removeImagen, updateProducto, uploadImagen } from '../../api/productos';
import {
  AppButton,
  AppConfirmDialog,
  AppHeader,
  AppInput,
  AppLoader,
  AppText,
  AppToast,
} from '../../components/common';
import { CATEGORIES } from '../../constants/categories';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';
import env from '../../env';

const DEFAULT_IMAGE = require('../../../assets/images/products/default_product.png');

const CAT_OPTIONS = CATEGORIES.filter((c) => c.id !== 'todos').map((c) => c.label);

function resolveUri(uri) {
  if (!uri) return null;
  if (uri.startsWith('http')) return uri;
  return `${env.MEDIA_BASE}${uri}`;
}

// muestra la imagen del producto y botones para cambiar/quitar
function ImageSection({ imagenUrl, loading, onUpload, onRequestRemove }) {
  const [imgError, setImgError] = useState(false);
  const fullUri = resolveUri(imagenUrl);

  return (
    <View style={imgSec.wrap}>
      <AppText variant="label" color={colors.textSecondary} style={imgSec.label}>
        Imagen del producto
      </AppText>

      <View style={imgSec.previewWrap}>
        {fullUri && !imgError ? (
          <Image
            source={{ uri: fullUri }}
            style={imgSec.preview}
            resizeMode="cover"
            onError={() => setImgError(true)}
          />
        ) : (
          <Image source={DEFAULT_IMAGE} style={imgSec.preview} resizeMode="cover" />
        )}
      </View>

      <View style={imgSec.btnRow}>
        <TouchableOpacity
          style={[imgSec.btn, imgSec.btnUpload]}
          onPress={onUpload}
          disabled={loading}
        >
          <AppText style={imgSec.btnUploadText}>
            {loading ? 'Subiendo...' : imagenUrl ? 'Cambiar imagen' : 'Subir imagen'}
          </AppText>
        </TouchableOpacity>

        {imagenUrl ? (
          <TouchableOpacity style={imgSec.btn} onPress={onRequestRemove} disabled={loading}>
            <AppText style={imgSec.removeText}>Eliminar</AppText>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const imgSec = StyleSheet.create({
  wrap: { gap: spacing.sm },
  label: { marginBottom: 2 },
  previewWrap: {
    width: '100%',
    height: 160,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
  },
  preview: { width: '100%', height: 160 },
  btnRow: { flexDirection: 'row', gap: spacing.sm },
  btn: { paddingVertical: 6 },
  btnUpload: {
    backgroundColor: colors.primarySurface,
    paddingHorizontal: spacing.md,
    borderRadius: borderRadius.md,
  },
  btnUploadText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
  removeText: { color: colors.error, fontSize: 13, fontWeight: '600' },
});

export default function ProductoFormScreen({ route, navigation }) {
  const { producto = null, focusImage = false } = route.params ?? {};
  const isEdit = !!producto;

  const [nombre, setNombre] = useState(producto?.nombre ?? '');
  const [descripcion, setDescripcion] = useState(producto?.descripcion ?? '');
  const [precio, setPrecio] = useState(producto ? String(producto.precio) : '');
  const [categoria, setCategoria] = useState(producto?.categoria ?? '');
  const [activo, setActivo] = useState(producto?.activo ?? true);
  const [imagenUrl, setImagenUrl] = useState(producto?.imagen_url ?? null);

  const [saving, setSaving] = useState(false);
  const [imgLoading, setImgLoading] = useState(false);
  const [productoId, setProductoId] = useState(producto?.id ?? null);
  const [errors, setErrors] = useState({});
  const [confirmRemoveImg, setConfirmRemoveImg] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', variant: 'success' });

  const showToast = (message, variant = 'success') => {
    setToast({ visible: true, message, variant });
    setTimeout(() => setToast((t) => ({ ...t, visible: false })), 2500);
  };

  // si viene del boton de camara en la lista, abrir picker
  useEffect(() => {
    if (focusImage && productoId) {
      const t = setTimeout(() => handlePickImage(), 400);
      return () => clearTimeout(t);
    }
  }, []);

  const handlePickImage = async () => {
    if (!productoId) {
      showToast('Guarda el producto primero para subir una imagen.', 'info');
      return;
    }

    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      showToast('Se necesita permiso para acceder a las fotos.', 'error');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (result.canceled) return;

    setImgLoading(true);
    try {
      const asset = result.assets[0];
      const formData = new FormData();

      if (Platform.OS === 'web' && asset.file) {
        // en web expo-image-picker expone el File real del navegador
        formData.append('file', asset.file);
      } else {
        const filename = asset.uri.split('/').pop();
        const ext = filename.split('.').pop();
        const mimeType = ext === 'png' ? 'image/png' : 'image/jpeg';
        formData.append('file', { uri: asset.uri, name: filename, type: mimeType });
      }

      const updated = await uploadImagen(productoId, formData);
      setImagenUrl(updated.imagen_url);
      showToast('Imagen actualizada');
    } catch {
      showToast('No se pudo subir la imagen.', 'error');
    } finally {
      setImgLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!nombre.trim()) errs.nombre = 'El nombre es obligatorio';
    const num = parseFloat(precio);
    if (isNaN(num) || num <= 0) errs.precio = 'Ingresa un precio válido mayor a 0';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;
    setSaving(true);
    try {
      const payload = {
        nombre: nombre.trim(),
        descripcion: descripcion.trim() || null,
        precio: parseFloat(precio),
        categoria: categoria.trim() || null,
        activo,
      };
      if (isEdit) {
        await updateProducto(productoId, payload);
      } else {
        const created = await createProducto(payload);
        setProductoId(created.id);
      }
      navigation.goBack();
    } catch {
      showToast('No se pudo guardar el producto. Intenta de nuevo.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <AppHeader
        title={isEdit ? 'Editar producto' : 'Nuevo producto'}
        onLeftPress={() => navigation.goBack()}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.form}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <AppInput
            label="Nombre *"
            value={nombre}
            onChangeText={setNombre}
            placeholder="Ej. Café latte"
            error={errors.nombre}
            maxLength={90}
            autoCapitalize="words"
          />

          <AppInput
            label="Descripción"
            value={descripcion}
            onChangeText={setDescripcion}
            placeholder="Descripción opcional"
            multiline
            numberOfLines={3}
            maxLength={500}
          />

          <AppInput
            label="Precio *"
            value={precio}
            onChangeText={setPrecio}
            placeholder="0.00"
            keyboardType="decimal-pad"
            error={errors.precio}
          />

          <View style={styles.fieldWrap}>
            <AppText variant="label" color={colors.textSecondary} style={styles.fieldLabel}>
              Categoría
            </AppText>
            <View style={styles.catGrid}>
              {CAT_OPTIONS.map((label) => {
                const isSelected = categoria.toLowerCase() === label.toLowerCase();
                return (
                  <TouchableOpacity
                    key={label}
                    style={[styles.catChip, isSelected && styles.catChipActive]}
                    onPress={() => setCategoria(isSelected ? '' : label)}
                  >
                    <AppText style={[styles.catChipText, isSelected && styles.catChipTextActive]}>
                      {label}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <View style={styles.toggleRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="body1" style={styles.toggleLabel}>Producto activo</AppText>
              <AppText variant="caption" color={colors.textSecondary}>
                Los productos inactivos no aparecen en el catálogo del mesero
              </AppText>
            </View>
            <TouchableOpacity
              style={[styles.toggle, activo && styles.toggleOn]}
              onPress={() => setActivo(!activo)}
            >
              <View style={[styles.toggleThumb, activo && styles.toggleThumbOn]} />
            </TouchableOpacity>
          </View>

          <ImageSection
            imagenUrl={imagenUrl}
            loading={imgLoading}
            onUpload={handlePickImage}
            onRequestRemove={() => setConfirmRemoveImg(true)}
          />

          <View style={styles.btnRow}>
            <AppButton
              variant="outline"
              label="Cancelar"
              onPress={() => navigation.goBack()}
              style={{ flex: 1 }}
            />
            <AppButton
              label={saving ? 'Guardando...' : 'Guardar'}
              onPress={handleSave}
              disabled={saving}
              style={{ flex: 1 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {saving && <AppLoader overlay />}

      <AppConfirmDialog
        visible={confirmRemoveImg}
        title="Eliminar imagen"
        message="¿Eliminar la imagen de este producto?"
        confirmLabel="Eliminar"
        cancelLabel="Cancelar"
        variant="danger"
        loading={imgLoading}
        onCancel={() => setConfirmRemoveImg(false)}
        onConfirm={async () => {
          if (!productoId) { setConfirmRemoveImg(false); return; }
          setImgLoading(true);
          try {
            await removeImagen(productoId);
            setImagenUrl(null);
            setConfirmRemoveImg(false);
          } catch {
            showToast('No se pudo eliminar la imagen.', 'error');
            setConfirmRemoveImg(false);
          } finally {
            setImgLoading(false);
          }
        }}
      />

      <AppToast message={toast.message} visible={toast.visible} variant={toast.variant} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  form: {
    padding: spacing.md,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  fieldWrap: { gap: spacing.sm },
  fieldLabel: { marginBottom: 2 },
  catGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  catChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: borderRadius.round,
    borderWidth: 1.5,
    borderColor: colors.divider,
    backgroundColor: colors.surface,
  },
  catChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  catChipText: { fontSize: 13, color: colors.textSecondary, fontWeight: '600' },
  catChipTextActive: { color: colors.textInverse },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    gap: spacing.md,
    ...shadows.xs,
  },
  toggleLabel: { fontWeight: '600', color: colors.textPrimary, marginBottom: 2 },
  toggle: {
    width: 48,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.divider,
    justifyContent: 'center',
    paddingHorizontal: 3,
    flexShrink: 0,
  },
  toggleOn: { backgroundColor: colors.primary },
  toggleThumb: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#fff',
    ...shadows.xs,
  },
  toggleThumbOn: { alignSelf: 'flex-end' },
  btnRow: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.sm,
  },
});
