import React from 'react';
import { View, Image, StyleSheet } from 'react-native';
import AppCard from '../common/AppCard';
import AppText from '../common/AppText';
import AppBadge from '../common/AppBadge';
import AppIconButton from '../common/AppIconButton';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';

export default function MenuItemCard({
  name,
  description,
  price,
  category,
  available = true,
  imageUri,
  onPress,
  onToggleAvailable,
  style,
}) {
  return (
    <AppCard elevated onPress={onPress} padding="none" style={[styles.card, style]}>
      {imageUri && (
        <Image source={{ uri: imageUri }} style={styles.image} />
      )}
      <View style={styles.body}>
        <View style={styles.top}>
          <View style={styles.info}>
            <AppText variant="h4" numberOfLines={1}>{name}</AppText>
            {category && (
              <AppText variant="caption" color={colors.textSecondary}>{category}</AppText>
            )}
          </View>
          {onToggleAvailable && (
            <AppIconButton
              icon={available ? 'toggle-switch' : 'toggle-switch-off-outline'}
              color={available ? colors.success : colors.textDisabled}
              size="md"
              variant="ghost"
              onPress={onToggleAvailable}
              accessibilityLabel={available ? 'Desactivar' : 'Activar'}
            />
          )}
        </View>
        {description && (
          <AppText variant="body2" color={colors.textSecondary} numberOfLines={2} style={styles.desc}>
            {description}
          </AppText>
        )}
        <View style={styles.bottom}>
          <AppText variant="h4" color={colors.primary}>
            ${price.toFixed(2)}
          </AppText>
          <AppBadge
            label={available ? 'Disponible' : 'No disponible'}
            variant={available ? 'success' : 'error'}
            size="sm"
          />
        </View>
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: 140,
    resizeMode: 'cover',
    backgroundColor: colors.background,
  },
  body: {
    padding: spacing.md,
  },
  top: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
    marginRight: spacing.sm,
  },
  desc: {
    marginTop: spacing.xs,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
});
