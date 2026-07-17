import client from './client';

export const getInventarioProductos = () => client.get('/inventario/productos');
