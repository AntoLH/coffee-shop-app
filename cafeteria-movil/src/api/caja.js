import { delay } from '../mock/delay';
import * as store from '../mock/store';

export const getPedidosListos = async () => {
  await delay();
  return store.pedidos
    .filter((p) => p.estado === 'Listo')
    .map((p) => ({ ...p, detalles: p.detalles.map((d) => ({ ...d })) }));
};

export const getCajaPedido = async (pedidoId) => {
  await delay();
  const pedido = store.findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  return { ...pedido, detalles: pedido.detalles.map((d) => ({ ...d })) };
};

export const cobrar = async (pedidoId, data) => {
  await delay(400);
  return { ...store.cobrarPedido(pedidoId, data.id_metodo_pago) };
};
