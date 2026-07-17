import { delay } from '../mock/delay';
import * as store from '../mock/store';

export const previewCorte = async () => {
  await delay();
  return store.previsualizarCorte();
};

export const getCortes = async () => {
  await delay();
  return store.cortes.map((c) => ({ ...c }));
};

export const createCorte = async (data) => {
  await delay(400);
  return { ...store.guardarCorte(data.fecha_inicio, data.fecha_fin) };
};
