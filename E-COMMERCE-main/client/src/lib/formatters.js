export const orderStatusSteps = ['pending', 'processing', 'shipped', 'delivered'];
export const orderStatusLabel = (status) => ({
  pending: 'Order placed',
  processing: 'Preparing',
  shipped: 'On the way',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}[status] || status);
export const peso = (n) => new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 }).format(Number(n) || 0);
export const reviewKey = (orderId, productId) => `${orderId}:${productId}`;
