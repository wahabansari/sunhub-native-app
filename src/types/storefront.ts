/** A seller's public storefront page. */
export interface Store {
  id: string;
  sellerId: string;
  name: string;
  title: string;
  subtitle: string;
  about: string;
  vision: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  services: string[];
  coverage: string[];
  logoUrl?: string;
  coverUrl?: string;
}

/** One finished job shown on a storefront. */
export interface Project {
  id: string;
  sellerId: string;
  title: string;
  service: string;
  category: string;
  location: string;
  description: string;
  imageUrls: string[];
}

export interface ProjectInput {
  title: string;
  service: string;
  category: string;
  location: string;
  description: string;
}
