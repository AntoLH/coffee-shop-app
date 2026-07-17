import { delay } from '../mock/delay';
import { mesas, pedidos } from '../mock/store';

export const getMesas = async () => {
  await delay();
  return mesas.map((m) => ({ ...m }));
};

export const getMesasDisponibles = async () => {
  await delay();
  const ocupadas = new Set(
    pedidos.filter((p) => !['Pagado', 'Cancelado'].includes(p.estado)).map((p) => p.id_mesa)
  );
  return mesas.filter((m) => !ocupadas.has(m.id)).map((m) => ({ ...m }));
};
