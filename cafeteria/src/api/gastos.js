import client from './client';

export const getGastos = (params) => client.get('/gastos/', { params });
export const createGasto = (data) => client.post('/gastos/', data);
export const updateGasto = (id, data) => client.put(`/gastos/${id}`, data);
export const deleteGasto = (id) => client.delete(`/gastos/${id}`);
