export interface OrderLine {
  name: string;
  qty: number;
  /** The catalog product, when the order line still points at one. */
  productId?: string;
}

/** One purchase from the buyer's order history. */
export interface OrderSummary {
  id: string;
  number: string;
  date?: string;
  status: string;
  total: number;
  shipping: number;
  tax: number;
  lines: OrderLine[];
}

/** One product in a seller's own catalog. */
export interface SellerListing {
  uuid: string;
  name: string;
  price: number;
  stock: number;
  unit: string;
  isActive: boolean;
  status: string;
  imageUrl?: string;
}

/** One order a seller has sold. */
export interface SoldItem {
  id: string;
  customer: string;
  date?: string;
  status: string;
  total: number;
  shipping: number;
  shippingType: string;
}

export interface AccountPage<T> {
  items: T[];
  total: number;
  page: number;
  hasMore: boolean;
}

export interface PasswordChange {
  current: string;
  next: string;
  confirmation: string;
}

export interface TrackedItem {
  name: string;
  brand?: string;
  condition?: string;
  qty: number;
  status: string;
  imageUrl?: string;
  trackingNumber?: string;
  /** An http(s) link to the carrier's tracking page, already validated. */
  trackingUrl?: string;
}

/** What the public order-status lookup returns for one order number. */
export interface TrackedOrder {
  number: string;
  date?: string;
  items: TrackedItem[];
}

export interface SecurityQuestionAnswer {
  question: string;
  answer: string;
}

export const SECURITY_QUESTION_COUNT = 3;
