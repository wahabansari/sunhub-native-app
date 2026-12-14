/** One negotiable deal the buyer has bid on or bought, and the chat attached to it. */
export interface TraderOffer {
  /** The chat id; missing when the deal has no conversation yet. */
  offerId?: string;
  listingId: string;
  title: string;
  /** The seller's price per unit or watt, when the row carries one. */
  price?: number;
  /** Panels are priced per watt; batteries, inverters and the rest per unit. */
  perWatt: boolean;
  status: string;
  updatedAt?: string;
  reason?: string;
}

/** Who sent a message, from the point of view of the person reading it. */
export type ChatSender = 'me' | 'sunhub' | 'system';

/** Which side of a deal the signed-in user is on. */
export type TraderRole = 'buyer' | 'seller';

export interface ChatMessage {
  id: string;
  from: ChatSender;
  text: string;
  at?: string;
  /** True for a message the buyer just sent that the server has not confirmed yet. */
  pending?: boolean;
}

export interface TraderPage<T> {
  items: T[];
  page: number;
  hasMore: boolean;
}
