import React from 'react';
import { View, StyleSheet } from 'react-native';
import ScreenWrapper from './ScreenWrapper';
import AppHeader from '../common/AppHeader';
import { useDrawer } from '../../context/DrawerContext';
import { colors } from '../../theme/colors';

// layout base para pantallas de admin en movil
export default function AdminShell({
  children,
  title,
  subtitle,
  navigation,
  currentRoute,
  headerRightActions,
  scrollable = false,
}) {
  const { open } = useDrawer();
  const canGoBack = navigation?.canGoBack?.() ?? false;

  return (
    <ScreenWrapper scrollable={scrollable} backgroundColor={colors.background}>
      <AppHeader
        title={title}
        subtitle={subtitle}
        leftIcon={canGoBack ? 'arrow-left' : 'menu'}
        onLeftPress={canGoBack ? () => navigation.goBack() : open}
        rightActions={headerRightActions}
      />
      <View style={styles.content}>{children}</View>
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
});
