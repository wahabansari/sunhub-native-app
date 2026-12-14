import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { usePathname } from 'expo-router';
import { useState } from 'react';

import { useToast } from '@/components/feedback/toast';
import { useSignInGate } from '@/contexts/sign-in-gate/sign-in-gate-context';
import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { wishlistService } from '@/services/wishlist';
import type { HomeProduct } from '@/types/home';

const WISHLIST_KEY = ['account', 'wishlist'] as const;

export function useWishlist() {
  const { state } = useAuth();
  const query = useQuery({
    queryKey: WISHLIST_KEY,
    queryFn: () => wishlistService.list(state.user?.id),
    enabled: state.status === 'authenticated',
  });

  return {
    products: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

/** Removes one product from the wishlist with the list updating instantly. */
export function useRemoveFromWishlist() {
  const client = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (uuid: string) => wishlistService.remove(uuid),
    onMutate: async (uuid) => {
      await client.cancelQueries({ queryKey: WISHLIST_KEY });
      const previous = client.getQueryData<HomeProduct[]>(WISHLIST_KEY);
      if (previous) {
        client.setQueryData(
          WISHLIST_KEY,
          previous.filter((product) => product.id !== uuid),
        );
      }
      return { previous };
    },
    onError: (error, _uuid, context) => {
      if (context?.previous) client.setQueryData(WISHLIST_KEY, context.previous);
      toast.show(toUserMessage(error), 'error');
    },
    onSettled: () => client.invalidateQueries({ queryKey: WISHLIST_KEY }),
  });
}

/**
 * The heart on a product: tells whether it is wishlisted and flips it. Signed-out buyers are sent to
 * the login screen first and brought back here.
 */
export function useWishlistToggle(uuid: string, sellerId?: string) {
  const { state } = useAuth();
  const { ask } = useSignInGate();
  const pathname = usePathname();
  const client = useQueryClient();
  const toast = useToast();
  const wishlist = useWishlist();
  const [override, setOverride] = useState<boolean | null>(null);

  const listed = wishlist.products.some((product) => product.id === uuid);
  const isWishlisted = override ?? listed;

  const mutation = useMutation({
    mutationFn: async (next: boolean) => {
      if (next) await wishlistService.add({ uuid, sellerId });
      else await wishlistService.remove(uuid);
    },
    onMutate: (next) => setOverride(next),
    onSuccess: (_data, next) => toast.show(next ? 'Saved to wishlist' : 'Removed from wishlist'),
    onError: (error) => {
      setOverride(null);
      toast.show(toUserMessage(error), 'error');
    },
    onSettled: async () => {
      await client.invalidateQueries({ queryKey: WISHLIST_KEY });
      setOverride(null);
    },
  });

  return {
    isWishlisted,
    isBusy: mutation.isPending,
    toggle: () => {
      if (state.status !== 'authenticated') {
        ask('Sign in to save products to your wishlist.', pathname);
        return;
      }
      if (!mutation.isPending) mutation.mutate(!isWishlisted);
    },
  };
}
