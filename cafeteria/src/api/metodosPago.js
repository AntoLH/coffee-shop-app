import client from './client';

export const getMetodosPago = () => client.get('/metodos-pago/');
