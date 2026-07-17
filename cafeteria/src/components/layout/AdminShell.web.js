import React from 'react';
import { Image, View, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import AppText from '../common/AppText';
import AppDivider from '../common/AppDivider';
import { SCREENS } from '../../constants/screens';
import { colors } from '../../theme/colors';
import { spacing, shadows } from '../../theme/spacing';

const logo = require('../../../assets/logo.png');

const NAV_ITEMS = [
  { route: SCREENS.DASHBOARD, icon: 'view-dashboard-outline', label: 'Dashboard' },
  { route: SCREENS.PRODUCTS, icon: 'food-outline', label: 'Productos' },
  { route: SCREENS.INVENTORY, icon: 'package-variant-closed', label: 'Inventario' },
  { route: SCREENS.INGREDIENTES, icon: 'basket-outline', label: 'Ingredientes' },
  { route: SCREENS.INVENTARIO_CRUD, icon: 'archive-outline', label: 'Inv. Stock' },
  { route: SCREENS.RECETAS, icon: 'chef-hat', label: 'Recetas' },
  { route: SCREENS.ORDERS, icon: 'clipboard-list-outline', label: 'Pedidos' },
  { route: SCREENS.SALES, icon: 'chart-bar', label: 'Ventas' },
  { route: SCREENS.USERS, icon: 'account-group-outline', label: 'Usuarios' },
  { route: SCREENS.REPORTS, icon: 'file-chart-outline', label: 'Reportes' },
  { route: SCREENS.SETTINGS, icon: 'cog-outline', label: 'Configuración' },
];

// version web del shell de admin, con sidebar fija
export default function AdminShell({
  children,
  title,
  subtitle,
  navigation,
  currentRoute,
  headerRightActions,
  scrollable = false,
}) {
  const canGoBack = navigation?.canGoBack?.() ?? false;

  return (
    <View style={styles.container}>
      {/* barra lateral */}
      <View style={styles.sidebar}>
        <View style={styles.brand}>
          <Image source={logo} style={styles.brandLogo} resizeMode="contain" />
          <AppText variant="h4" color={colors.textInverse} style={styles.brandText}>
            Cafetería
          </AppText>
        </View>
        <AppDivider color={colors.primaryLight} />
        <ScrollView style={styles.navList} showsVerticalScrollIndicator={false}>
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <TouchableOpacity
                key={item.route}
                onPress={() => navigation?.navigate(item.route)}
                style={[styles.navItem, active && styles.navItemActive]}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons
                  name={item.icon}
                  size={20}
                  color={active ? colors.textInverse : colors.secondaryLight}
                />
                <AppText
                  variant="body2"
                  color={active ? colors.textInverse : colors.secondaryLight}
                  style={styles.navLabel}
                >
                  {item.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* contenido principal */}
      <View style={styles.main}>
        {/* barra superior */}
        <View style={styles.topbar}>
          <View style={styles.topbarLeft}>
            {canGoBack && (
              <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                <MaterialCommunityIcons name="arrow-left" size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            )}
            <View>
              <AppText variant="h3">{title}</AppText>
              {subtitle ? (
                <AppText variant="caption" color={colors.textSecondary}>{subtitle}</AppText>
              ) : null}
            </View>
          </View>
          <View style={styles.topbarRight}>
            {headerRightActions?.map((action, i) => (
              <TouchableOpacity key={i} onPress={action.onPress} style={styles.topbarAction}>
                <MaterialCommunityIcons name={action.icon} size={22} color={colors.textSecondary} />
              </TouchableOpacity>
            ))}
          </View>
        </View>
        <AppDivider />
        {scrollable ? (
          <ScrollView style={styles.scrollContent} showsVerticalScrollIndicator={false}>
            {children}
          </ScrollView>
        ) : (
          <View style={styles.content}>{children}</View>
        )}
      </View>
    </View>
  );
}

const SIDEBAR_WIDTH = 220;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: 'row',
  },
  sidebar: {
    width: SIDEBAR_WIDTH,
    backgroundColor: colors.primaryDark,
    ...shadows.md,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    paddingTop: spacing.xl,
  },
  brandLogo: {
    width: 28,
    height: 28,
  },
  brandText: {
    marginLeft: spacing.sm,
  },
  navList: {
    flex: 1,
    paddingVertical: spacing.sm,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginHorizontal: spacing.sm,
    borderRadius: 8,
  },
  navItemActive: {
    backgroundColor: colors.primary,
  },
  navLabel: {
    marginLeft: spacing.sm,
  },
  main: {
    flex: 1,
    backgroundColor: colors.background,
  },
  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
  },
  topbarLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  backBtn: {
    padding: spacing.xs,
  },
  topbarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  topbarAction: {
    padding: spacing.xs,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    flex: 1,
  },
});
