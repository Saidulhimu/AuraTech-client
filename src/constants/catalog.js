export const PRODUCT_CATEGORIES = [
  'Smartphones',
  'Laptops',
  'Audio',
  'Wearables',
  'Accessories',
  'Power & Charging',
];

export const ORDER_STATUS_STEPS = ['pending', 'confirmed', 'shipped', 'delivered'];

export const ORDER_STATUS_STYLES = {
  pending: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  confirmed: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  shipped: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20',
  delivered: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  cancelled: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
};

export const SHIPPING_FLAT_BDT = 120;
export const FREE_SHIPPING_THRESHOLD = 15000;
