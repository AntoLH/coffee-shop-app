import client from './client';

export const getReporteVentas = (desde, hasta) =>
  client.get('/reportes/ventas', { params: { desde, hasta } });

export const getReporteProductos = (desde, hasta) =>
  client.get('/reportes/productos-top', { params: { desde, hasta } });

export const getReporteInventario = () => client.get('/reportes/inventario');
