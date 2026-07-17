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
import GastosScreen from '../screens/cashier/GastosScreen';
import CorteCajaScreen from '../screens/cashier/CorteCajaScreen';

const Stack = createNativeStackNavigator();
const RoleStack = createNativeStackNavigator();

// pantalla inicial segun el rol del usuario
const ROLE_TO_SCREEN = {
  [ROLES.WAITER]:  SCREENS.WAITER,
  [ROLES.KITCHEN]: SCREENS.KITCHEN,
  [ROLES.CASHIER]: SCREENS.CASHIER,
};

function DrawerRoot() {
  const { role } = useAuth();
  const initialRoute = ROLE_TO_SCREEN[role] ?? SCREENS.WAITER;

  return (
    <DrawerProvider>
      <View style={{ flex: 1 }}>
        <RoleStack.Navigator screenOptions={{ headerShown: false }} initialRouteName={initialRoute}>
          <RoleStack.Screen name={SCREENS.WAITER}    component={WaiterScreen} />
          <RoleStack.Screen name={SCREENS.CASHIER}   component={CashierScreen} />
          <RoleStack.Screen name={SCREENS.KITCHEN}   component={KitchenScreen} />
          <RoleStack.Screen name={SCREENS.GASTOS}    component={GastosScreen} />
          <RoleStack.Screen name={SCREENS.CORTE_CAJA} component={CorteCajaScreen} />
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
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
