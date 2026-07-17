import axios from 'axios';
import env from '../env';

// cliente axios para todas las peticiones al backend
const client = axios.create({
  baseURL: env.API_URL,
  timeout: env.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// devuelve solo los datos de la respuesta
client.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(error)
);

export default client;
