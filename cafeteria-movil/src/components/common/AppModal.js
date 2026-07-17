import React from 'react';
import { Modal, View, TouchableOpacity, StyleSheet, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import AppText from './AppText';
import AppIconButton from './AppIconButton';
import AppDivider from './AppDivider';
import { colors } from '../../theme/colors';
import { spacing, borderRadius, shadows } from '../../theme/spacing';

const SIZE_WIDTHS = { sm: '80%', md: '90%', lg: '95%', full: '100%' };
const SIZE_MAX = { sm: 320, md: 480, lg: 640, full: undefined };

export default function AppModal({
  visible,
  onClose,
  title,
  children,
  size = 'md',
  showCloseButton = true,
  footer,
  style,
}) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity style={StyleSheet.absoluteFill} onPress={onClose} activeOpacity={1} />
        <View
          style={[
            styles.sheet,
            {
              width: SIZE_WIDTHS[size],
              maxWidth: SIZE_MAX[size],
            },
            size === 'full' && styles.fullSheet,
            style,
          ]}
        >
          {(title || showCloseButton) && (
            <>
              <View style={styles.header}>
                {title && (
                  <AppText variant="h4" style={styles.title} numberOfLines={1}>
                    {title}
                  </AppText>
                )}
                {showCloseButton && (
                  <AppIconButton
                    icon="close"
                    size="sm"
                    variant="ghost"
                    onPress={onClose}
                    accessibilityLabel="Cerrar"
                  />
                )}
              </View>
              <AppDivider />
            </>
          )}
          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
          {footer && (
            <>
              <AppDivider />
              <View style={styles.footer}>{footer}</View>
            </>
          )}
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    maxHeight: '85%',
    ...shadows.lg,
  },
  fullSheet: {
    height: '100%',
    maxHeight: '100%',
    borderRadius: 0,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: {
    flex: 1,
    marginRight: spacing.sm,
  },
  body: {
    padding: spacing.lg,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: spacing.md,
    gap: spacing.sm,
  },
});
