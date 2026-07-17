import React from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SCREENS, ROLES } from '../constants';
import { useAuth } from '../context/AuthContext';
import { DrawerProvider } from '../context/DrawerContext';
import SideMenu from './SideMenu';

import SplashScreen from '../screens/auth/SplashScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import WaiterScreen from '../screens/waiter/WaiterScreen';
import MesaOrdenScreen from '../screens/waiter/MesaOrdenScreen';
import CrearPedidoScreen from '../screens/waiter/CrearPedidoScreen';
import PedidoDetalleScreen from '../screens/waiter/PedidoDetalleScreen';
import CashierScreen from '../screens/cashier/CashierScreen';
import KitchenScreen from '../screens/kitchen/KitchenScreen';
import DashboardScreen from '../screens/admin/DashboardScreen';
import InventoryScreen from '../screens/admin/InventoryScreen';
import ProductosScreen from '../screens/admin/ProductosScreen';
import ProductoFormScreen from '../screens/admin/ProductoFormScreen';
import OrdersScreen from '../screens/admin/OrdersScreen';
import SalesScreen from '../screens/admin/SalesScreen';
import UsersScreen from '../screens/admin/UsersScreen';
import UsuarioFormScreen from '../screens/admin/UsuarioFormScreen';
import ReportsScreen from '../screens/admin/ReportsScreen';
import SettingsScreen from '../screens/admin/SettingsScreen';
import GastosScreen from '../screens/cashier/GastosScreen';
import CorteCajaScreen from '../screens/cashier/CorteCajaScreen';
import IngredientesScreen from '../screens/admin/IngredientesScreen';
import InventarioCrudScreen from '../screens/admin/InventarioCrudScreen';
import RecetasScreen from '../screens/admin/RecetasScreen';

const Stack = createNativeStackNavigator();
const RoleStack = createNativeStackNavigator();

// pantalla inicial segun el rol del usuario
const ROLE_TO_SCREEN = {
  [ROLES.WAITER]:  SCREENS.WAITER,
  [ROLES.KITCHEN]: SCREENS.KITCHEN,
  [ROLES.CASHIER]: SCREENS.CASHIER,
  [ROLES.ADMIN]:   SCREENS.DASHBOARD,
};

function DrawerRoot() {
  const { role } = useAuth();
  const initialRoute = ROLE_TO_SCREEN[role] ?? SCREENS.DASHBOARD;

  return (
    <DrawerProvider>
      <View style={{ flex: 1 }}>
        <RoleStack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>
          <RoleStack.Screen name={SCREENS.DASHBOARD} component={DashboardScreen} />
          <RoleStack.Screen name={SCREENS.WAITER}    component={WaiterScreen} />
          <RoleStack.Screen name={SCREENS.CASHIER}   component={CashierScreen} />
          <RoleStack.Screen name={SCREENS.KITCHEN}   component={KitchenScreen} />
          <RoleStack.Screen name={SCREENS.INVENTORY} component={InventoryScreen} />
          <RoleStack.Screen name={SCREENS.PRODUCTS}  component={ProductosScreen} />
          <RoleStack.Screen name={SCREENS.ORDERS}    component={OrdersScreen} />
          <RoleStack.Screen name={SCREENS.SALES}     component={SalesScreen} />
          <RoleStack.Screen name={SCREENS.USERS}      component={UsersScreen} />
          <RoleStack.Screen name={SCREENS.REPORTS}   component={ReportsScreen} />
          <RoleStack.Screen name={SCREENS.SETTINGS}  component={SettingsScreen} />
          <RoleStack.Screen name={SCREENS.GASTOS}    component={GastosScreen} />
          <RoleStack.Screen name={SCREENS.CORTE_CAJA} component={CorteCajaScreen} />
          <RoleStack.Screen name={SCREENS.INGREDIENTES}    component={IngredientesScreen} />
          <RoleStack.Screen name={SCREENS.INVENTARIO_CRUD} component={InventarioCrudScreen} />
          <RoleStack.Screen name={SCREENS.RECETAS}         component={RecetasScreen} />
        </RoleStack.Navigator>

        <SideMenu />
      </View>
    </DrawerProvider>
  );
}

export default function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name={SCREENS.SPLASH} component={SplashScreen} />
            <Stack.Screen name={SCREENS.LOGIN}  component={LoginScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="DrawerRoot"             component={DrawerRoot} />
            <Stack.Screen name={SCREENS.MESA_ORDEN}     component={MesaOrdenScreen} />
            <Stack.Screen name={SCREENS.CREAR_PEDIDO}   component={CrearPedidoScreen} />
            <Stack.Screen name={SCREENS.PEDIDO_DETALLE} component={PedidoDetalleScreen} />
            <Stack.Screen name={SCREENS.PRODUCT_FORM}   component={ProductoFormScreen} />
            <Stack.Screen name={SCREENS.USUARIO_FORM}   component={UsuarioFormScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
