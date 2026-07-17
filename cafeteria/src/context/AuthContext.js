import React, { createContext, useContext, useState } from 'react';
import { ROLES } from '../constants';

const AuthContext = createContext(null);

const TIPO_EMPLEADO_TO_ROLE = {
  administrador: ROLES.ADMIN,
  mesero: ROLES.WAITER,
  cocinero: ROLES.KITCHEN,
  cajero: ROLES.CASHIER,
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  const login = (userData) => {
    const normalizedTipo = userData.tipo_empleado?.toLowerCase().trim();
    const resolvedRole = TIPO_EMPLEADO_TO_ROLE[normalizedTipo] ?? ROLES.ADMIN;
    setUser(userData);
    setRole(resolvedRole);
    setIsAuthenticated(true);
  };

  const logout = () => {
    setUser(null);
    setRole(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    role,
    isAuthenticated,
    login,
    logout,
    // compatibilidad
    setUser,
    setRole,
    setIsAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

export default AuthContext;
