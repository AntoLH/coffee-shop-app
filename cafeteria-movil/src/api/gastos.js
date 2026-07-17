import { delay } from '../mock/delay';
import * as store from '../mock/store';

export const getGastos = async () => {
  await delay();
  return store.gastos.map((g) => ({ ...g }));
};

export const createGasto = async (data) => {
  await delay(400);
  return { ...store.agregarGasto(data) };
};

export const updateGasto = async (id, data) => {
  await delay(400);
  return { ...store.actualizarGasto(id, data) };
};

export const deleteGasto = async (id) => {
  await delay(300);
  store.eliminarGasto(id);
};
