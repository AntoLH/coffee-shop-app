import React from 'react';
import { View, TouchableOpacity, StyleSheet } from 'react-native';
import AppText from './AppText';
import AppBadge from './AppBadge';
import AppAvatar from './AppAvatar';
import AppDivider from './AppDivider';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export default function AppListItem({
  title,
  subtitle,
  leftAvatar,
  rightContent,
  badge,
  badgeVariant = 'primary',
  onPress,
  divider = false,
  style,
}) {
  const inner = (
    <View style={[styles.row, style]}>
      {leftAvatar && (
        <AppAvatar uri={leftAvatar.uri} name={leftAvatar.name} size="sm" style={styles.leftAvatar} />
      )}

      <View style={styles.content}>
        <AppText variant="body1" numberOfLines={1}>{title}</AppText>
        {subtitle && (
          <AppText variant="caption" color={colors.textSecondary} numberOfLines={1} style={styles.subtitle}>
            {subtitle}
          </AppText>
        )}
      </View>

      {badge && <AppBadge label={badge} variant={badgeVariant} size="sm" style={styles.badge} />}
      {rightContent && <View style={styles.right}>{rightContent}</View>}
    </View>
  );

  return (
    <>
      {onPress ? (
        <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
          {inner}
        </TouchableOpacity>
      ) : (
        inner
      )}
      {divider && <AppDivider />}
    </>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
  },
  leftAvatar: {
    marginRight: spacing.sm,
  },
  content: {
    flex: 1,
    marginRight: spacing.sm,
  },
  subtitle: {
    marginTop: 2,
  },
  badge: {
    marginRight: spacing.xs,
  },
  right: {
    marginLeft: spacing.xs,
  },
});
