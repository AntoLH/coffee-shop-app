// cambiar SERVER_IP segun donde este el backend
// celular fisico: ip de la compu en wifi / emulador android: 10.0.2.2 / ios: 127.0.0.1
const SERVER_IP = 'localhost';

const ENV = {
  development: {
    API_URL: `http://${SERVER_IP}:8000/api/v1`,
    MEDIA_BASE: `http://${SERVER_IP}:8000`,
    TIMEOUT: 10000,
  },
  production: {
    API_URL: 'https://api.cafeteria.com/api/v1',
    MEDIA_BASE: 'https://api.cafeteria.com',
    TIMEOUT: 15000,
  },
};

const getEnv = () => {
  if (__DEV__) return ENV.development;
  return ENV.production;
};

export default getEnv();
