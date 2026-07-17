import client from './client';

export const getPedidosListos = () => client.get('/caja/pedidos/listos');
export const getCajaPedido = (pedidoId) => client.get(`/caja/pedidos/${pedidoId}`);
export const cobrar = (pedidoId, data) =>
  client.post(`/caja/pedidos/${pedidoId}/cobrar`, data);
