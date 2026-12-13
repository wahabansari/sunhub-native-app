import type { OrderSummary } from '@/types/account';

export type PurchasedProduct = { id: string; name: string; date?: string };

/** Each product the buyer ordered, once, keeping the most recent purchase (orders come newest first). */
export function purchasedProducts(orders: OrderSummary[]): PurchasedProduct[] {
  const seen = new Map<string, PurchasedProduct>();
  for (const order of orders) {
    for (const line of order.lines) {
      if (line.productId && !seen.has(line.productId)) {
        seen.set(line.productId, { id: line.productId, name: line.name, date: order.date });
      }
    }
  }
  return [...seen.values()];
}
