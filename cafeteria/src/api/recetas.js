import client from './client';

export const getRecetaProducto = (idProducto) => client.get(`/recetas/producto/${idProducto}`);

export const createReceta = (data) => client.post('/recetas/', data);

export const updateReceta = (id, data) => client.put(`/recetas/${id}`, data);

export const deleteReceta = (id) => client.delete(`/recetas/${id}`);

export const reemplazarReceta = (idProducto, lineas) =>
  client.put(`/recetas/producto/${idProducto}/reemplazar`, lineas);
