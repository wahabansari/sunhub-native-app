import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Linking } from 'react-native';

import { useToast } from '@/components/feedback/toast';
import { env } from '@/config/env';
import { useAuth } from '@/hooks/use-auth';
import { useAddToCart } from '@/hooks/use-cart';
import { useStartChat } from '@/hooks/use-trader';
import type { QUICK_ACTIONS } from '@/constants/home-content';
import type { HomeArticle, HomeBrand, HomeCategory, HomeDeal, HomeProduct } from '@/types/home';

const BLOG_URL = env.blogUrl;

type QuickActionId = (typeof QUICK_ACTIONS)[number]['id'];

function openExternal(url: string): void {
  if (/^https:\/\//i.test(url)) void Linking.openURL(url);
}

/** Every tappable element on the home screen resolves to a route (or an explicit notice) here. */
export function useHomeNavigation(scrollToPickup: () => void) {
  const router = useRouter();
  const chatStarter = useStartChat();
  const { add } = useAddToCart();
  const toast = useToast();
  const { state } = useAuth();
  const isSignedIn = state.status === 'authenticated';

  return useMemo(
    () => ({
      openSearch: () => router.push('/search'),
      openShop: () => router.push('/shop'),
      openDeals: () => router.push('/deals'),
      openProducts: () => router.push('/products'),
      openBrands: () => router.push('/brands'),
      openInfo: () => router.push('/info'),
      joinSunhub: () => router.push('/register'),
      openAdvertise: () => router.push('/request/advertise'),
      openAbout: () => router.push('/info/about'),
      openDeal: (deal: HomeDeal) => router.push(`/deals/${deal.id}`),
      openProduct: (product: HomeProduct) => router.push(`/products/${product.id}`),
      openCategory: (category: HomeCategory) =>
        router.push({ pathname: '/products', params: { category: String(category.parentId) } }),
      openBrand: (brand: HomeBrand) =>
        router.push({ pathname: '/products', params: { brand: brand.id } }),
      openState: (code: string) => router.push({ pathname: '/deals', params: { state: code } }),
      openArticle: (article: HomeArticle) => openExternal(article.url ?? BLOG_URL),
      openBlog: () => openExternal(BLOG_URL),
      quickAction: (id: QuickActionId) => {
        if (id === 'trader') router.push('/deals');
        else if (id === 'direct') router.push('/products');
        else if (id === 'pickup') scrollToPickup();
        else router.push('/calculator');
      },
      openProfile: () => router.push(isSignedIn ? '/account' : '/login'),
      chat: (deal: HomeDeal) => chatStarter.start(deal.id),
      openCart: () => router.push('/cart'),
      addToCart: (product: HomeProduct) =>
        add(product.id, product.moq ?? 1, { moq: product.moq, stock: product.stock }),
      comingSoon: (feature: string) => toast.show(`${feature} are coming soon.`, 'info'),
    }),
    [add, chatStarter, isSignedIn, router, scrollToPickup, toast],
  );
}
