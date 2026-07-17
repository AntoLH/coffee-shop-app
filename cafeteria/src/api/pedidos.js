import client from './client';

export const getPedidosActivos = () => client.get('/pedidos/activos');
export const getPedidoCompleto = (id) => client.get(`/pedidos/${id}`);
export const crearPedido = (data) => client.post('/pedidos/', data);
export const agregarProducto = (pedidoId, data) =>
  client.post(`/pedidos/${pedidoId}/productos`, data);
export const cambiarEstado = (pedidoId, data) =>
  client.put(`/pedidos/${pedidoId}/estado`, data);
export const eliminarProducto = (pedidoId, detalleId) =>
  client.delete(`/pedidos/${pedidoId}/productos/${detalleId}`);
export const enviarACocina = (pedidoId) =>
  client.put(`/pedidos/${pedidoId}/enviar-cocina`);
export const updateObservaciones = (pedidoId, data) =>
  client.patch(`/pedidos/${pedidoId}/observaciones`, data);
