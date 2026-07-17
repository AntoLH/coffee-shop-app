import { delay } from '../mock/delay';
import { productos } from '../mock/store';

export const getProductos = async () => {
  await delay();
  return productos.map((p) => ({ ...p }));
};
