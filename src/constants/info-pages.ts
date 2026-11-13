import { env } from '@/config/env';

/** The Sunhub website of this environment; long legal pages open there in the in-app browser. */
export const WEB_ORIGIN = env.domainUrl;

export type InfoPage = {
  id: string;
  title: string;
  hint?: string;
  /** A screen inside the app. */
  route?: '/info/faq' | '/info/contact' | '/info/events';
  /** A page on the website, opened in the in-app browser. */
  webPath?: string;
};

export type InfoGroup = { title: string; pages: InfoPage[] };

export const INFO_GROUPS: InfoGroup[] = [
  {
    title: 'Help',
    pages: [
      { id: 'faq', title: 'FAQ', hint: 'Answers to common questions', route: '/info/faq' },
      { id: 'contact', title: 'Contact us', hint: 'Send us a message', route: '/info/contact' },
      {
        id: 'how-to-buy',
        title: 'How to buy',
        hint: 'Buying on Sunhub',
        webPath: '/trader/how-to-buy',
      },
      {
        id: 'how-to-sell',
        title: 'How to sell',
        hint: 'Selling on Sunhub',
        webPath: '/trader/how-to-sell',
      },
    ],
  },
  {
    title: 'Company',
    pages: [
      { id: 'about', title: 'About Sunhub', webPath: '/about-sunhub' },
      { id: 'events', title: 'Events', hint: 'Webinars and demos', route: '/info/events' },
    ],
  },
  {
    title: 'Legal',
    pages: [
      { id: 'terms-of-use', title: 'Terms of use', webPath: '/terms-of-use' },
      { id: 'terms-of-sale', title: 'Terms of sale', webPath: '/terms-of-sale' },
      { id: 'buyer-terms', title: 'Buyer terms', webPath: '/buyer-terms' },
      { id: 'seller-terms', title: 'Seller terms', webPath: '/seller-terms' },
      { id: 'privacy-policy', title: 'Privacy policy', webPath: '/privacy-policy' },
      { id: 'privacy-notice', title: 'Privacy notice', webPath: '/privacy-notice' },
      {
        id: 'do-not-sell',
        title: 'Do not sell or share my personal information',
        webPath: '/do-not-sell-or-share-my-personal-information',
      },
    ],
  },
];

export const CONTACT_PHONE = '(800) 409-9172';

export const CONTACT_SUBJECTS = [
  { label: 'Sales', value: 'sales' },
  { label: 'Product information', value: 'product_info' },
  { label: 'Technical issue', value: 'technical_issue' },
  { label: 'Seller help', value: 'seller_help' },
  { label: 'Shipping', value: 'shipping' },
  { label: 'Refunds', value: 'refunds' },
  { label: 'Billing', value: 'billing' },
  { label: 'Other', value: 'other' },
] as const;
