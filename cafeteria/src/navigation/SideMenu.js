import React, { useEffect, useRef } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../context/AuthContext';
import { useDrawer } from '../context/DrawerContext';
import { ROLES, SCREENS } from '../constants';
import { colors } from '../theme/colors';
import { borderRadius, shadows, spacing } from '../theme/spacing';

const DRAWER_W = 280;

const NAV_ITEMS = {
  [ROLES.ADMIN]: [
    { label: 'Dashboard',     screen: SCREENS.DASHBOARD       },
    { label: 'Productos',     screen: SCREENS.PRODUCTS        },
    { label: 'Inventario',    screen: SCREENS.INVENTORY       },
    { label: 'Ingredientes',  screen: SCREENS.INGREDIENTES    },
    { label: 'Inv. Stock',    screen: SCREENS.INVENTARIO_CRUD },
    { label: 'Recetas',       screen: SCREENS.RECETAS         },
    { label: 'Pedidos',       screen: SCREENS.ORDERS          },
    { label: 'Ventas',        screen: SCREENS.SALES           },
    { label: 'Usuarios',      screen: SCREENS.USERS           },
    { label: 'Reportes',      screen: SCREENS.REPORTS         },
    { label: 'Configuración', screen: SCREENS.SETTINGS        },
  ],
  [ROLES.WAITER]:  [{ label: 'Mesas',  screen: SCREENS.WAITER  }],
  [ROLES.KITCHEN]: [{ label: 'Cocina', screen: SCREENS.KITCHEN }],
  [ROLES.CASHIER]: [
    { label: 'Caja',        screen: SCREENS.CASHIER    },
    { label: 'Gastos',      screen: SCREENS.GASTOS     },
    { label: 'Corte de Caja', screen: SCREENS.CORTE_CAJA },
  ],
};

const ROLE_LABELS = {
  [ROLES.ADMIN]:   'Administrador',
  [ROLES.WAITER]:  'Mesero',
  [ROLES.KITCHEN]: 'Cocina',
  [ROLES.CASHIER]: 'Cajero',
};

export default function SideMenu() {
  const { isOpen, close } = useDrawer();
  const { user, role, logout } = useAuth();
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();

  const slideAnim = useRef(new Animated.Value(-DRAWER_W)).current;
  const fadeAnim  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isOpen) {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: 0,         duration: 240, useNativeDriver: true }),
        Animated.timing(fadeAnim,  { toValue: 1,         duration: 240, useNativeDriver: true }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, { toValue: -DRAWER_W, duration: 200, useNativeDriver: true }),
        Animated.timing(fadeAnim,  { toValue: 0,         duration: 200, useNativeDriver: true }),
      ]).start();
    }
  }, [isOpen]);

  const goTo = (screen) => {
    close();
    navigation.navigate('DrawerRoot', { screen });
  };

  const handleLogout = () => {
    close();
    logout();
  };

  const items  = NAV_ITEMS[role] ?? [];
  const initials = user
    ? `${user.nombre?.[0] ?? ''}${user.apellido_paterno?.[0] ?? ''}`.toUpperCase()
    : '?';

  return (
    <View
      style={StyleSheet.absoluteFill}
      pointerEvents={isOpen ? 'auto' : 'none'}
    >
      {/* fondo oscuro */}
      <TouchableWithoutFeedback onPress={close}>
        <Animated.View
          style={[StyleSheet.absoluteFill, { backgroundColor: colors.overlay, opacity: fadeAnim }]}
        />
      </TouchableWithoutFeedback>

      {/* panel */}
      <Animated.View
        style={[
          styles.panel,
          { paddingTop: insets.top + spacing.md, paddingBottom: insets.bottom + spacing.md },
          { transform: [{ translateX: slideAnim }] },
        ]}
      >
        {/* info usuario */}
        <View style={styles.userSection}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={styles.userName} numberOfLines={1}>
            {user ? `${user.nombre} ${user.apellido_paterno}` : '—'}
          </Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{ROLE_LABELS[role] ?? role}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* items de menu */}
        <ScrollView showsVerticalScrollIndicator={false} style={styles.navList}>
          {items.map((item) => (
            <TouchableOpacity
              key={item.screen}
              style={styles.navItem}
              onPress={() => goTo(item.screen)}
              activeOpacity={0.65}
            >
              <Text style={styles.navLabel}>{item.label}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.divider} />

        {/* cerrar sesion */}
        <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.7}>
          <Text style={styles.logoutText}>Cerrar sesión</Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: DRAWER_W,
    backgroundColor: colors.surface,
    ...shadows.xl,
  },
  userSection: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.xs,
  },
  avatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  avatarText: {
    color: colors.textInverse,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: 1,
  },
  userName: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: '700',
  },
  roleBadge: {
    alignSelf: 'flex-start',
    backgroundColor: colors.primarySurface,
    borderRadius: borderRadius.round,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  roleText: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginHorizontal: spacing.lg,
    marginVertical: spacing.sm,
  },
  navList: {
    flex: 1,
  },
  navItem: {
    paddingVertical: spacing.md - 2,
    paddingHorizontal: spacing.lg,
  },
  navLabel: {
    color: colors.textPrimary,
    fontSize: 15,
    fontWeight: '500',
  },
  logoutBtn: {
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
  },
  logoutText: {
    color: colors.error,
    fontSize: 15,
    fontWeight: '600',
  },
});
