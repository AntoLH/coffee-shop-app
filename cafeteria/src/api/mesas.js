import client from './client';

export const getMesas = () => client.get('/mesas/');
export const getMesasDisponibles = () => client.get('/mesas/disponibles');
