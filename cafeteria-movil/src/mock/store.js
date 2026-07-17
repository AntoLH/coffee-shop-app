const nowHora = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

const round2 = (n) => Math.round(n * 100) / 100;

let nextPedidoId = 200;
let nextDetalleId = 900;
let nextGastoId = 10;
let nextCorteId = 5;

export const USERS = [
  { id: 1, nombre: 'Alonso', apellido_paterno: 'García', tipo_empleado: 'mesero', codigo: 'MES001', contrasena: '1234' },
  { id: 2, nombre: 'Emiliano', apellido_paterno: 'Figueroa', tipo_empleado: 'cocinero', codigo: 'COC001', contrasena: '1234' },
  { id: 3, nombre: 'Daira', apellido_paterno: 'Morales', tipo_empleado: 'cajero', codigo: 'CAJ001', contrasena: '1234' },
];

export const mesas = [
  { id: 1, num_mesa: 1 },
  { id: 2, num_mesa: 2 },
  { id: 3, num_mesa: 3 },
  { id: 4, num_mesa: 4 },
  { id: 5, num_mesa: 5 },
  { id: 6, num_mesa: 6 },
  { id: 7, num_mesa: 7 },
  { id: 8, num_mesa: 8 },
];

export const productos = [
  { id: 1, nombre: 'Café Americano', precio: 35, imagen_url: null },
  { id: 2, nombre: 'Café Latte', precio: 55, imagen_url: null },
  { id: 3, nombre: 'Cappuccino', precio: 55, imagen_url: null },
  { id: 4, nombre: 'Té Verde', precio: 40, imagen_url: null },
  { id: 5, nombre: 'Chocolate Caliente', precio: 50, imagen_url: null },
  { id: 6, nombre: 'Limonada', precio: 38, imagen_url: null },
  { id: 7, nombre: 'Sandwich Club', precio: 95, imagen_url: null },
  { id: 8, nombre: 'Ensalada César', precio: 110, imagen_url: null },
  { id: 9, nombre: 'Quesadilla', precio: 70, imagen_url: null },
  { id: 10, nombre: 'Panini de Pollo', precio: 85, imagen_url: null },
  { id: 11, nombre: 'Brownie', precio: 65, imagen_url: null },
  { id: 12, nombre: 'Tarta de Queso', precio: 75, imagen_url: null },
  { id: 13, nombre: 'Pastel de Chocolate', precio: 68, imagen_url: null },
  { id: 14, nombre: 'Croissant', precio: 45, imagen_url: null },
  { id: 15, nombre: 'Baguette', precio: 40, imagen_url: null },
  { id: 16, nombre: 'Dona', precio: 30, imagen_url: null },
  { id: 17, nombre: 'Papas Fritas', precio: 42, imagen_url: null },
  { id: 18, nombre: 'Nuez Mixta', precio: 38, imagen_url: null },
  { id: 19, nombre: 'Fruta Picada', precio: 35, imagen_url: null },
];

const productoById = (id) => productos.find((p) => p.id === id);

function buildDetalle(id_producto, cantidad) {
  const producto = productoById(id_producto);
  return {
    id: nextDetalleId++,
    id_producto,
    nombre_producto: producto?.nombre ?? 'Producto',
    cantidad,
    subtotal: round2((producto?.precio ?? 0) * cantidad),
  };
}

function recomputeTotal(pedido) {
  pedido.total = round2(pedido.detalles.reduce((sum, d) => sum + d.subtotal, 0));
}

function makePedido({ id_mesa, nombre_cliente, observaciones, estado, enviado, detalleItems = [] }) {
  const mesa = mesas.find((m) => m.id === id_mesa);
  const pedido = {
    id: nextPedidoId++,
    id_mesa,
    num_mesa: mesa?.num_mesa,
    nombre_cliente,
    observaciones: observaciones ?? null,
    estado,
    enviado,
    hora: nowHora(),
    id_metodo_pago: null,
    detalles: detalleItems.map(([id_producto, cantidad]) => buildDetalle(id_producto, cantidad)),
    total: 0,
  };
  recomputeTotal(pedido);
  return pedido;
}

export const pedidos = [
  makePedido({ id_mesa: 2, nombre_cliente: 'Mesa 2', estado: 'Pendiente', enviado: false, detalleItems: [[7, 1]] }),
  makePedido({ id_mesa: 3, nombre_cliente: 'Mesa 3', estado: 'Pendiente', enviado: true, detalleItems: [[2, 2], [14, 2]] }),
  makePedido({ id_mesa: 5, nombre_cliente: 'Mesa 5', estado: 'En Preparación', enviado: true, detalleItems: [[3, 3], [12, 2], [11, 1]] }),
  makePedido({ id_mesa: 7, nombre_cliente: 'Mesa 7', estado: 'Listo', enviado: true, detalleItems: [[4, 2], [8, 2], [16, 3]] }),
];

export const metodosPago = [
  { id: 1, metodo: 'Efectivo' },
  { id: 2, metodo: 'Tarjeta' },
  { id: 3, metodo: 'Transferencia' },
];

export const gastos = [
  { id: nextGastoId++, concepto: 'Granos de café', categoria: 'Ingredientes', monto: 850, fecha: '2026-07-05', observaciones: null },
  { id: nextGastoId++, concepto: 'Leche (10L)', categoria: 'Ingredientes', monto: 200, fecha: '2026-07-05', observaciones: null },
  { id: nextGastoId++, concepto: 'Servilletas y vasos', categoria: 'Suministros', monto: 175, fecha: '2026-07-05', observaciones: 'Compra mensual' },
  { id: nextGastoId++, concepto: 'Gas LP', categoria: 'Servicios', monto: 350, fecha: '2026-07-04', observaciones: null },
];

export const cortes = [
  { id: nextCorteId++, fecha_inicio: '2026-07-03', fecha_fin: '2026-07-03', ventas_total: 3820, gastos_total: 620, ganancia: 3200, pedidos_atendidos: 21 },
  { id: nextCorteId++, fecha_inicio: '2026-07-04', fecha_fin: '2026-07-04', ventas_total: 4510, gastos_total: 350, ganancia: 4160, pedidos_atendidos: 24 },
];

// helpers usados por src/api

export function findPedido(id) {
  return pedidos.find((p) => p.id === Number(id));
}

export function findMesa(id) {
  return mesas.find((m) => m.id === Number(id));
}

export function crearPedido({ id_mesa, nombre_cliente, observaciones }) {
  const pedido = makePedido({
    id_mesa,
    nombre_cliente,
    observaciones,
    estado: 'Pendiente',
    enviado: false,
  });
  pedidos.push(pedido);
  return pedido;
}

export function agregarProducto(pedidoId, id_producto, cantidad = 1) {
  const pedido = findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.detalles.push(buildDetalle(id_producto, cantidad));
  recomputeTotal(pedido);
  return pedido;
}

export function eliminarProducto(pedidoId, detalleId) {
  const pedido = findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.detalles = pedido.detalles.filter((d) => d.id !== Number(detalleId));
  recomputeTotal(pedido);
  return pedido;
}

export function enviarACocina(pedidoId) {
  const pedido = findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.enviado = true;
  return pedido;
}

export function updateObservaciones(pedidoId, observaciones) {
  const pedido = findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.observaciones = observaciones;
  return pedido;
}

export function marcarEnPreparacion(pedidoId) {
  const pedido = findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.estado = 'En Preparación';
  return pedido;
}

export function marcarListo(pedidoId) {
  const pedido = findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.estado = 'Listo';
  return pedido;
}

export function cobrarPedido(pedidoId, id_metodo_pago) {
  const pedido = findPedido(pedidoId);
  if (!pedido) throw new Error('Pedido no encontrado');
  pedido.estado = 'Pagado';
  pedido.id_metodo_pago = id_metodo_pago;
  return pedido;
}

export function agregarGasto(data) {
  const gasto = { id: nextGastoId++, ...data };
  gastos.push(gasto);
  return gasto;
}

export function actualizarGasto(id, data) {
  const idx = gastos.findIndex((g) => g.id === Number(id));
  if (idx === -1) throw new Error('Gasto no encontrado');
  gastos[idx] = { ...gastos[idx], ...data, id: gastos[idx].id };
  return gastos[idx];
}

export function eliminarGasto(id) {
  const idx = gastos.findIndex((g) => g.id === Number(id));
  if (idx !== -1) gastos.splice(idx, 1);
}

export function previsualizarCorte() {
  const pagados = pedidos.filter((p) => p.estado === 'Pagado');
  const ventas_total = round2(pagados.reduce((sum, p) => sum + p.total, 0));
  const gastos_total = round2(gastos.reduce((sum, g) => sum + Number(g.monto), 0));
  const porMetodo = (nombre) =>
    round2(pagados.filter((p) => metodosPago.find((m) => m.id === p.id_metodo_pago)?.metodo === nombre)
      .reduce((sum, p) => sum + p.total, 0));

  return {
    ventas_total,
    gastos_total,
    ganancia: round2(ventas_total - gastos_total),
    pedidos_atendidos: pagados.length,
    efectivo: porMetodo('Efectivo'),
    tarjeta: porMetodo('Tarjeta'),
    transferencia: porMetodo('Transferencia'),
  };
}

export function guardarCorte(fecha_inicio, fecha_fin) {
  const preview = previsualizarCorte();
  const corte = { id: nextCorteId++, fecha_inicio, fecha_fin, ...preview };
  cortes.push(corte);
  return corte;
}
