import { API_ENDPOINTS } from '@/constants/api';
import { AppError, isAppError } from '@/errors/app-error';
import { apiClient } from '@/services/api';
import {
  imageUrls,
  isRecord,
  numberValue,
  recordFrom,
  stringValue,
} from '@/services/catalog/catalog-normalizers';
import type { TrackedItem, TrackedOrder } from '@/types/account';
import { safeTrackingUrl } from '@/utils/links';

const ORDER_NUMBER = /^[A-Za-z0-9-]{3,40}$/;

function normalizeItem(entry: unknown): TrackedItem | null {
  if (!isRecord(entry)) return null;
  const product = recordFrom(entry.item);
  const trackingNumber = stringValue(entry.tracking_number).replace('?trknbr=', '');
  const condition = stringValue(product.condition).replace(/_/g, ' ');

  return {
    name: stringValue(product.name) || stringValue(entry.name, 'Item'),
    brand: stringValue(recordFrom(product.brand).name) || undefined,
    condition: condition || undefined,
    qty: Math.max(1, numberValue(entry.qty, 1)),
    status: stringValue(entry.status),
    imageUrl: imageUrls(product.images)[0],
    trackingNumber: trackingNumber || undefined,
    trackingUrl: safeTrackingUrl(entry.tracking_url),
  };
}

/** Reads the order from the lookup response, which wraps it in `data` as an object or a one-row list. */
export function normalizeTrackedOrder(payload: unknown): TrackedOrder | null {
  const data = isRecord(payload) ? payload.data : undefined;
  const order = Array.isArray(data) ? data[0] : data;
  if (!isRecord(order)) return null;

  const items = (Array.isArray(order.order_items) ? order.order_items : [])
    .map(normalizeItem)
    .filter((entry): entry is TrackedItem => entry !== null);

  return {
    number: stringValue(order.order_number),
    date: stringValue(order.created_at) || undefined,
    items,
  };
}

const NOT_FOUND = 'We could not find an order with that number.';

/** Public lookup by order number; it needs no sign-in, so guests can track an order too. */
export async function trackOrder(orderNumber: string): Promise<TrackedOrder> {
  const number = orderNumber.trim();
  if (!ORDER_NUMBER.test(number)) {
    throw new AppError('ACCOUNT_REQUEST_FAILED', 'Invalid order number', {
      userMessage: 'Enter the order number from your confirmation email.',
    });
  }

  let payload: unknown;
  try {
    payload = await apiClient.request<unknown>({
      method: 'POST',
      path: API_ENDPOINTS.commerce.orderStatus,
      body: {
        fields: ['id', 'order_number', 'created_at'],
        with: ['order_items.item.brand', 'order_items.item.images'],
        limit: 1,
        order_number: number,
      },
    });
  } catch (error) {
    if (isAppError(error) && error.status !== undefined && error.status < 500) {
      throw new AppError('ACCOUNT_REQUEST_FAILED', 'Order not found', {
        status: error.status,
        userMessage: NOT_FOUND,
      });
    }
    throw error;
  }

  const order = normalizeTrackedOrder(payload);
  if (!order || !order.items.length) {
    throw new AppError('ACCOUNT_REQUEST_FAILED', 'Order not found', { userMessage: NOT_FOUND });
  }
  return order;
}
