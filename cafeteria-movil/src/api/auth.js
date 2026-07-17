import { delay } from '../mock/delay';
import { USERS } from '../mock/store';

export const loginApi = async (codigo, contrasena) => {
  await delay(400);
  const user = USERS.find(
    (u) => u.codigo.toLowerCase() === String(codigo).toLowerCase() && u.contrasena === contrasena
  );
  if (!user) {
    const err = new Error('Credenciales inválidas');
    err.response = { status: 401 };
    throw err;
  }
  const { contrasena: _pw, ...userData } = user;
  return userData;
};
