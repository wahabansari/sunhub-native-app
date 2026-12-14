/** One number on the seller's sales snapshot. */
export interface SalesMetric {
  key: string;
  label: string;
  value: number;
}

export const BUSINESS_TYPES = ['individual', 'company', 'non_profit', 'government_entity'] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];

/** The seller's payout (Stripe Connect) account, as far as the profile reports it. */
export interface PayoutAccount {
  id?: string;
  businessName: string;
  businessType: string;
  website: string;
}

export interface PayoutInput {
  businessName: string;
  businessType: BusinessType;
  website: string;
}

/** One negotiable deal the seller listed. */
export interface SellerDeal {
  listingId: string;
  title: string;
  price?: number;
  /** Panels are priced per watt; batteries, inverters and the rest per unit. */
  perWatt: boolean;
  status: string;
  createdAt?: string;
  updatedAt?: string;
  offerCount: number;
}

export type DealStatus = 'Active' | 'Inactive';
