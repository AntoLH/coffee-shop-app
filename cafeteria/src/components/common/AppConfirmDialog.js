import React from 'react';
import { View, StyleSheet } from 'react-native';
import AppModal from './AppModal';
import AppText from './AppText';
import AppButton from './AppButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

const VARIANT_MAP = {
  default: { icon: null, color: colors.primary, confirmVariant: 'primary' },
  danger: { icon: 'alert-circle-outline', color: colors.error, confirmVariant: 'danger' },
  warning: { icon: 'alert-outline', color: colors.warning, confirmVariant: 'primary' },
};

export default function AppConfirmDialog({
  visible,
  onConfirm,
  onCancel,
  title = '¿Confirmar acción?',
  message,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant = 'default',
  loading = false,
}) {
  const v = VARIANT_MAP[variant] ?? VARIANT_MAP.default;

  return (
    <AppModal
      visible={visible}
      onClose={onCancel}
      title={title}
      size="sm"
      showCloseButton={false}
      footer={
        <View style={styles.footer}>
          <AppButton
            label={cancelLabel}
            onPress={onCancel}
            variant="ghost"
            size="md"
            disabled={loading}
          />
          <AppButton
            label={confirmLabel}
            onPress={onConfirm}
            variant={v.confirmVariant}
            size="md"
            loading={loading}
          />
        </View>
      }
    >
      {message && (
        <AppText variant="body2" color={colors.textSecondary} style={styles.message}>
          {message}
        </AppText>
      )}
    </AppModal>
  );
}

const styles = StyleSheet.create({
  message: {
    lineHeight: 22,
  },
  footer: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
});
