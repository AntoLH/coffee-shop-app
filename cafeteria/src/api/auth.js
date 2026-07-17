import client from './client';

export const loginApi = (codigo_empleado, contrasena) =>
  client.post('/auth/login', { codigo_empleado, contrasena });
