import client from './client';

export const getCocinaOrders = () => client.get('/cocina/pedidos');
export const marcarEnPreparacion = (pedidoId) =>
  client.put(`/cocina/pedidos/${pedidoId}/en-preparacion`);
export const marcarListo = (pedidoId) =>
  client.put(`/cocina/pedidos/${pedidoId}/listo`);
