import type { Href } from 'expo-router';

import { env } from '@/config/env';

/** The Sunhub website of this environment; used for links that leave the app. */
export const WEB_ORIGIN = env.domainUrl;

export type InfoPage = {
  id: string;
  title: string;
  hint?: string;
  href: Href;
};

export type InfoGroup = { title: string; pages: InfoPage[] };

export const INFO_GROUPS: InfoGroup[] = [
  {
    title: 'Explore',
    pages: [
      { id: 'stores', title: 'Storefronts', hint: 'Find sellers and installers', href: '/stores' },
      {
        id: 'exclusive',
        title: 'Exclusive deals',
        hint: 'Hand-picked trader deals',
        href: '/deals/exclusive',
      },
      { id: 'videos', title: 'Videos', hint: 'Product and how-to videos', href: '/videos' },
      {
        id: 'calculator',
        title: 'Price calculator',
        hint: 'Panel cost and system size',
        href: '/calculator',
      },
    ],
  },
  {
    title: 'Request a service',
    pages: [
      {
        id: 'custom-order',
        title: 'Custom order',
        hint: 'We source a list of products',
        href: '/request/custom-order',
      },
      {
        id: 'rv-quote',
        title: 'RV solar quote',
        hint: 'Solar for your RV or trailer',
        href: '/request/rv-quote',
      },
      { id: 'advertise', title: 'Advertise on Sunhub', href: '/request/advertise' },
    ],
  },
  {
    title: 'Help',
    pages: [
      { id: 'faq', title: 'FAQ', hint: 'Answers to common questions', href: '/info/faq' },
      { id: 'contact', title: 'Contact us', hint: 'Send us a message', href: '/info/contact' },
      { id: 'how-to-buy', title: 'How to buy', hint: 'Buying on Sunhub', href: '/info/how-to-buy' },
      {
        id: 'how-to-sell',
        title: 'How to sell',
        hint: 'Selling on Sunhub',
        href: '/info/how-to-sell',
      },
    ],
  },
  {
    title: 'Company',
    pages: [
      { id: 'about', title: 'About Sunhub', href: '/info/about' },
      { id: 'events', title: 'Events', hint: 'Webinars and demos', href: '/info/events' },
    ],
  },
  {
    title: 'Legal',
    pages: [
      { id: 'terms-of-use', title: 'Terms of use', href: '/info/terms-of-use' },
      { id: 'terms-of-sale', title: 'Terms of sale', href: '/info/terms-of-sale' },
      { id: 'buyer-terms', title: 'Buyer terms', href: '/info/buyer-terms' },
      { id: 'seller-terms', title: 'Seller terms', href: '/info/seller-terms' },
      { id: 'privacy-policy', title: 'Privacy policy', href: '/info/privacy-policy' },
      { id: 'privacy-notice', title: 'Privacy notice', href: '/info/privacy-notice' },
      {
        id: 'do-not-sell',
        title: 'Do not sell or share my personal information',
        href: '/info/do-not-sell',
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
