import { delay } from '../mock/delay';
import { metodosPago } from '../mock/store';

export const getMetodosPago = async () => {
  await delay();
  return metodosPago.map((m) => ({ ...m }));
};
