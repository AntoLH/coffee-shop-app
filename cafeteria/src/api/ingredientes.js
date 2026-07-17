import client from './client';

export const getIngredientes = () => client.get('/ingredientes/');

export const createIngrediente = (data) => client.post('/ingredientes/', data);

export const updateIngrediente = (id, data) => client.put(`/ingredientes/${id}`, data);

export const deleteIngrediente = (id) => client.delete(`/ingredientes/${id}`);
