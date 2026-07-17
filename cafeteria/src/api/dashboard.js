import client from './client';

export const getDashboardResumen = (params = {}) =>
  client.get('/dashboard/resumen', { params });

export const getDashboardFinanciero = (params = {}) =>
  client.get('/dashboard/financiero', { params });
