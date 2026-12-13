/** A seller as listed in the storefront directory or the saved list. */
export interface StoreSummary {
  /** The store profile id; this is what gets saved. */
  id: string;
  /** The seller's user id; this is what the storefront page opens with. */
  sellerId: string;
  name: string;
  title: string;
  address: string;
  phone: string;
  services: string[];
  logoUrl?: string;
}

export type StoreSort = 'recent' | 'az' | 'za' | 'popular';

export interface StoreQuery {
  search: string;
  service: string;
  sort: StoreSort;
}

export interface Video {
  id: string;
  title: string;
  category: string;
  duration: string;
  description: string;
  thumbnailUrl?: string;
  videoUrl?: string;
}

export interface VideoCategory {
  id: string;
  name: string;
}

export interface CustomOrderLine {
  name: string;
  qty: number;
}

/** A custom order as shown publicly: what is wanted and where, never who asked. */
export interface CustomOrderSummary {
  id: string;
  title: string;
  status: string;
  location: string;
  date?: string;
  lines: CustomOrderLine[];
}

export interface CustomOrderItemInput {
  /** Set when the product was picked from the catalog. */
  itemId?: string;
  name: string;
  qty: number;
  description?: string;
}

export interface CustomOrderInput {
  title: string;
  items: CustomOrderItemInput[];
  stateName: string;
  city: string;
  zip: string;
  address: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  notes: string;
}

export interface ContactDetails {
  name: string;
  email: string;
  phone: string;
}

export interface RvSurveyInput extends ContactDetails {
  zip: string;
  address: string;
  message: string;
  answers: { question: string; answer: string | string[] }[];
}

export interface AdvertisingInput extends ContactDetails {
  company: string;
  category: string;
  budget: string;
  details: string;
}
