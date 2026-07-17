// categorias por palabra clave

export const CATEGORIES = [
  { id: 'todos',     label: 'Todos',     icon: 'view-grid-outline',   color: '#6B5D54' },
  { id: 'bebidas',   label: 'Bebidas',   icon: 'coffee-outline',      color: '#5D4037' },
  { id: 'platos',    label: 'Platos',    icon: 'food-fork-drink',     color: '#2E7D32' },
  { id: 'postres',   label: 'Postres',   icon: 'cake-variant-outline',color: '#7B1FA2' },
  { id: 'panaderia', label: 'Panadería', icon: 'bread-slice-outline', color: '#E65100' },
  { id: 'snacks',    label: 'Snacks',    icon: 'food-apple-outline',  color: '#1565C0' },
];

const KEYWORD_CATEGORY = {
  bebidas:   ['café','cafe','latte','cappuccino','americano','espresso','té','te','jugo','agua','bebida','refresco','matcha','smoothie','leche','frappé','frappe','limonada'],
  platos:    ['sandwich','sándwich','ensalada','panini','pasta','sopa','pollo','carne','hamburguesa','wrap','burrito','taco','quesadilla'],
  postres:   ['brownie','muffin','postre','pastel','tarta','helado','flan','cheesecake','chocolate','cupcake'],
  panaderia: ['croissant','baguette','bagel','dona','donut','empanada'],
  snacks:    ['snack','botana','chips','papas','palomitas','nuez','fruta','granola'],
};

const KEYWORD_ICON = [
  { keys: ['café','cafe','latte','cappuccino','americano','espresso','frappé','frappe'], icon: 'coffee' },
  { keys: ['té','te matcha','matcha'], icon: 'tea' },
  { keys: ['jugo','smoothie','limonada'], icon: 'cup-water' },
  { keys: ['agua'], icon: 'water' },
  { keys: ['brownie','pastel','tarta'], icon: 'cake-slice' },
  { keys: ['muffin','cupcake'], icon: 'cupcake' },
  { keys: ['croissant'], icon: 'croissant' },
  { keys: ['ensalada'], icon: 'food-apple' },
  { keys: ['sandwich','sándwich','panini'], icon: 'bread-slice' },
  { keys: ['baguette','pan'], icon: 'baguette' },
];

export function getProductCategory(nombre) {
  const lower = nombre.toLowerCase();
  for (const [catId, keywords] of Object.entries(KEYWORD_CATEGORY)) {
    if (keywords.some((k) => lower.includes(k))) return catId;
  }
  return 'snacks';
}

export function getProductIcon(nombre) {
  const lower = nombre.toLowerCase();
  for (const { keys, icon } of KEYWORD_ICON) {
    if (keys.some((k) => lower.includes(k))) return icon;
  }
  return 'food-fork-drink';
}

export function getCategoryColor(catId) {
  return CATEGORIES.find((c) => c.id === catId)?.color ?? '#6B5D54';
}

export function getCategoryLabel(catId) {
  return CATEGORIES.find((c) => c.id === catId)?.label ?? 'Otros';
}
