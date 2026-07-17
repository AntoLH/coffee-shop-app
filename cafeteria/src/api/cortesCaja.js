import client from './client';

export const previewCorte = (params) => client.get('/cortes-caja/preview', { params });
export const getCortes = () => client.get('/cortes-caja/');
export const createCorte = (data) => client.post('/cortes-caja/', data);
