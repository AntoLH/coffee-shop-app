import React, { useState } from 'react';
import { View, Image, StyleSheet, ActivityIndicator } from 'react-native';
import AppCard from '../common/AppCard';
import AppText from '../common/AppText';
import AppIconButton from '../common/AppIconButton';
import { colors } from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import env from '../../env';

const DEFAULT_IMAGE = require('../../../assets/images/products/default_product.png');
const IMAGE_HEIGHT = 110;

const resolveUri = (uri) => {
  if (!uri) return null;
  if (uri.startsWith('http')) return uri;
  return `${env.MEDIA_BASE}${uri}`;
};

function ProductImage({ uri }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const fullUri = resolveUri(uri);

  if (fullUri && !error) {
    return (
      <View style={imgStyles.wrap}>
        {loading && (
          <View style={imgStyles.loaderWrap}>
            <ActivityIndicator size="small" color={colors.textDisabled} />
          </View>
        )}
        <Image
          source={{ uri: fullUri }}
          style={[imgStyles.image, loading && imgStyles.hidden]}
          resizeMode="cover"
          onLoad={() => setLoading(false)}
          onError={() => { setLoading(false); setError(true); }}
        />
      </View>
    );
  }

  return (
    <Image
      source={DEFAULT_IMAGE}
      style={imgStyles.defaultImage}
      resizeMode="cover"
    />
  );
}

const imgStyles = StyleSheet.create({
  wrap: {
    width: '100%',
    height: IMAGE_HEIGHT,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
    overflow: 'hidden',
    backgroundColor: colors.background,
  },
  image: {
    width: '100%',
    height: IMAGE_HEIGHT,
  },
  hidden: {
    opacity: 0,
    position: 'absolute',
  },
  loaderWrap: {
    width: '100%',
    height: IMAGE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceAlt,
  },
  defaultImage: {
    width: '100%',
    height: IMAGE_HEIGHT,
    borderTopLeftRadius: borderRadius.lg,
    borderTopRightRadius: borderRadius.lg,
  },
});

export default function ProductCard({
  name,
  price,
  category,
  categoryColor,
  imageUri,
  quantity = 0,
  onAdd,
  onRemove,
  onPress,
  disabled = false,
  style,
}) {
  const inCart = quantity > 0;

  return (
    <AppCard
      elevated={inCart}
      onPress={!disabled ? onPress : undefined}
      padding="none"
      style={[styles.card, inCart && styles.inCart, disabled && styles.disabled, style]}
    >
      <ProductImage uri={imageUri} />

      <View style={styles.body}>
        <AppText variant="body2" numberOfLines={2} style={styles.name}>{name}</AppText>
        {category ? (
          <AppText
            variant="caption"
            style={[styles.category, { color: categoryColor ?? colors.textSecondary }]}
            numberOfLines={1}
          >
            {category}
          </AppText>
        ) : null}
        <View style={styles.bottom}>
          <AppText variant="label" style={styles.price}>{`$${Number(price).toFixed(2)}`}</AppText>
          {!disabled && (
            <View style={styles.counter}>
              {inCart && (
                <AppIconButton
                  icon="minus"
                  size="sm"
                  variant="outline"
                  onPress={onRemove}
                  accessibilityLabel="Quitar"
                />
              )}
              {inCart && (
                <AppText variant="button" style={styles.qty}>{quantity}</AppText>
              )}
              <AppIconButton
                icon="plus"
                size="sm"
                variant="primary"
                onPress={onAdd}
                accessibilityLabel="Agregar"
              />
            </View>
          )}
        </View>
      </View>

      {inCart && (
        <View style={styles.cartBadge}>
          <AppText style={styles.cartBadgeText}>{quantity}</AppText>
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: {
    overflow: 'hidden',
  },
  inCart: {
    borderColor: colors.primary,
    borderWidth: 2,
  },
  disabled: {
    opacity: 0.6,
  },
  body: {
    padding: spacing.sm,
  },
  name: {
    color: colors.textPrimary,
    fontWeight: '600',
    marginBottom: 2,
  },
  category: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.3,
    marginBottom: 2,
  },
  bottom: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  price: {
    color: colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  counter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  qty: {
    minWidth: 20,
    textAlign: 'center',
    color: colors.textPrimary,
    fontWeight: '700',
  },
  cartBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  cartBadgeText: {
    fontSize: 11,
    fontWeight: '800',
    color: colors.textInverse,
    lineHeight: 14,
  },
});
