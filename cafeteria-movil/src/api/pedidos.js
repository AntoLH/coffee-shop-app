import { delay } from '../mock/delay';
import * as store from '../mock/store';

export const getPedidosActivos = async () => {
  await delay();
  return store.pedidos
    .filter((p) => !['Pagado', 'Cancelado'].includes(p.estado))
    .map((p) => ({ ...p, detalles: p.detalles.map((d) => ({ ...d })) }));
};

export const getPedidoCompleto = async (id) => {
  await delay();
  const pedido = store.findPedido(id);
  if (!pedido) throw new Error('Pedido no encontrado');
  return { ...pedido, detalles: pedido.detalles.map((d) => ({ ...d })) };
};

export const crearPedido = async (data) => {
  await delay(400);
  return { ...store.crearPedido(data) };
};

export const agregarProducto = async (pedidoId, data) => {
  await delay(300);
  return { ...store.agregarProducto(pedidoId, data.id_producto, data.cantidad ?? 1) };
};

export const cambiarEstado = async (pedidoId, data) => {
  await delay(300);
  const pedido = store.findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.estado = data.estado;
  return { ...pedido };
};

export const eliminarProducto = async (pedidoId, detalleId) => {
  await delay(300);
  return { ...store.eliminarProducto(pedidoId, detalleId) };
};

export const enviarACocina = async (pedidoId) => {
  await delay(400);
  return { ...store.enviarACocina(pedidoId) };
};

export const updateObservaciones = async (pedidoId, data) => {
  await delay(300);
  return { ...store.updateObservaciones(pedidoId, data.observaciones) };
};
