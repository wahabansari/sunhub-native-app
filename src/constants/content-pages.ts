import about from '@/content/pages/about.json';
import buyerTerms from '@/content/pages/buyer-terms.json';
import doNotSell from '@/content/pages/do-not-sell.json';
import howToBuy from '@/content/pages/how-to-buy.json';
import howToSell from '@/content/pages/how-to-sell.json';
import privacyNotice from '@/content/pages/privacy-notice.json';
import privacyPolicy from '@/content/pages/privacy-policy.json';
import sellerTerms from '@/content/pages/seller-terms.json';
import termsOfSale from '@/content/pages/terms-of-sale.json';
import termsOfUse from '@/content/pages/terms-of-use.json';

export type ContentBlock = { type: string; text: string };

export type ContentPage = { title: string; blocks: ContentBlock[] };

export const PRIVACY_EMAIL = 'data.privacy@sunhub.com';

/** Company and legal text shipped with the app, taken from the website's pages. */
export const CONTENT_PAGES = {
  about,
  'how-to-buy': howToBuy,
  'how-to-sell': howToSell,
  'terms-of-use': termsOfUse,
  'terms-of-sale': termsOfSale,
  'buyer-terms': buyerTerms,
  'seller-terms': sellerTerms,
  'privacy-policy': privacyPolicy,
  'privacy-notice': privacyNotice,
  'do-not-sell': doNotSell,
} satisfies Record<string, ContentPage>;

export type ContentSlug = keyof typeof CONTENT_PAGES;

export function contentPage(slug: unknown): ContentPage | null {
  return typeof slug === 'string' && Object.hasOwn(CONTENT_PAGES, slug)
    ? CONTENT_PAGES[slug as ContentSlug]
    : null;
}
