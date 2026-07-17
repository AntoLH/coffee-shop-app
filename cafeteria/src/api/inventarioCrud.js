import client from './client';

export const getInventario = () => client.get('/inventario/');

export const createEntrada = (data) => client.post('/inventario/', data);

export const updateEntrada = (id, data) => client.put(`/inventario/${id}`, data);

export const deleteEntrada = (id) => client.delete(`/inventario/${id}`);
