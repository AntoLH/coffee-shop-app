import client from './client';

export const getProductos = () => client.get('/productos/');

export const getProductosAdmin = () => client.get('/productos/admin');

export const createProducto = (data) => client.post('/productos/admin', data);

export const updateProducto = (id, data) => client.put(`/productos/admin/${id}`, data);

export const toggleActivo = (id, activo) =>
  client.patch(`/productos/admin/${id}/activo`, { activo });

export const uploadImagen = (id, formData) =>
  client.post(`/productos/${id}/imagen`, formData, {
    transformRequest: [(data) => data],
    headers: { 'Content-Type': undefined },
  });

export const removeImagen = (id) => client.delete(`/productos/${id}/imagen`);
