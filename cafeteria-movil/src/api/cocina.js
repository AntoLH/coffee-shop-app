import { delay } from '../mock/delay';
import * as store from '../mock/store';

export const getCocinaOrders = async () => {
  await delay();
  return store.pedidos
    .filter((p) => p.enviado && ['Pendiente', 'En Preparación'].includes(p.estado))
    .map((p) => ({ ...p, detalles: p.detalles.map((d) => ({ ...d })) }));
};

export const marcarEnPreparacion = async (pedidoId) => {
  await delay(300);
  return { ...store.marcarEnPreparacion(pedidoId) };
};

export const marcarListo = async (pedidoId) => {
  await delay(300);
  return { ...store.marcarListo(pedidoId) };
};
