/** One place a fulfillment service ships from. */
export interface ResellerLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
}

/** A custom order fulfillment service ("reseller") the seller works with. */
export interface Reseller {
  id: string;
  company: string;
  contactName: string;
  email: string;
  locations: ResellerLocation[];
}

export interface ResellerInput {
  company: string;
  contactName: string;
  email: string;
}

export type LocationInput = Omit<ResellerLocation, 'id'>;
