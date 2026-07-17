import React from 'react';
import { View, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppText from './AppText';
import AppIconButton from './AppIconButton';
import { colors } from '../../theme/colors';
import { spacing } from '../../theme/spacing';

export default function AppHeader({
  title,
  subtitle,
  leftIcon = 'arrow-left',
  onLeftPress,
  rightActions = [],
  backgroundColor = colors.primary,
  titleColor = colors.textInverse,
  style,
}) {
  const insets = useSafeAreaInsets();
  const isDark = titleColor === colors.textInverse;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor, paddingTop: insets.top + spacing.xs },
        style,
      ]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundColor}
      />

      <View style={styles.left}>
        {onLeftPress && (
          <AppIconButton
            icon={leftIcon}
            size="md"
            variant="ghost"
            color={titleColor}
            onPress={onLeftPress}
            accessibilityLabel="Volver"
            style={styles.leftButton}
          />
        )}
      </View>

      <View style={styles.center}>
        <AppText variant="h4" color={titleColor} numberOfLines={1} align="center" style={styles.titleText}>
          {title}
        </AppText>
        {subtitle && (
          <AppText
            variant="caption"
            color={titleColor + 'AA'}
            numberOfLines={1}
            align="center"
            style={styles.subtitle}
          >
            {subtitle}
          </AppText>
        )}
      </View>

      <View style={styles.right}>
        {rightActions.map((action, i) => (
          <AppIconButton
            key={i}
            icon={action.icon}
            size="md"
            variant="ghost"
            color={titleColor}
            onPress={action.onPress}
            accessibilityLabel={action.label}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingBottom: spacing.md,
    minHeight: 64,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 5,
    zIndex: 10,
  },
  left: {
    width: 52,
    alignItems: 'flex-start',
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  right: {
    flexDirection: 'row',
    alignItems: 'center',
    minWidth: 52,
    justifyContent: 'flex-end',
  },
  leftButton: {
    marginLeft: -spacing.xs,
  },
  titleText: {
    fontWeight: '700',
  },
  subtitle: {
    marginTop: 1,
  },
});
