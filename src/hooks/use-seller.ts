import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Linking } from 'react-native';

import { useToast } from '@/components/feedback/toast';
import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { sellerService } from '@/services/seller';
import type { DealStatus, PayoutInput } from '@/types/seller';

export function useSalesSnapshot() {
  const { state } = useAuth();
  const query = useQuery({
    queryKey: ['account', 'snapshot'],
    queryFn: () => sellerService.getSnapshot(),
    enabled: state.status === 'authenticated',
  });

  return {
    metrics: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function usePayoutAccount() {
  const { state } = useAuth();
  const query = useQuery({
    queryKey: ['account', 'payout'],
    queryFn: () => sellerService.getPayoutAccount(),
    enabled: state.status === 'authenticated',
  });

  return {
    account: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

/** Opens a Stripe onboarding link in the browser; only the https Stripe link the service validated. */
async function openStripe(url: string): Promise<void> {
  await Linking.openURL(url);
}

export function useStartOnboarding() {
  const toast = useToast();
  return useMutation({
    mutationFn: async () => openStripe(await sellerService.getOnboardingUrl()),
    onError: (error) => toast.show(toUserMessage(error), 'error'),
  });
}

export function useCreatePayout() {
  const client = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: async (input: PayoutInput) =>
      openStripe(await sellerService.createPayoutAccount(input)),
    onSuccess: () => client.invalidateQueries({ queryKey: ['account', 'payout'] }),
    onError: (error) => toast.show(toUserMessage(error), 'error'),
  });
}

/** Turns one of the seller's products on or off; the list refreshes afterwards. */
export function useSetProductActive() {
  const client = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ uuid, active }: { uuid: string; active: boolean }) =>
      sellerService.setProductsActive([uuid], active),
    onSuccess: (_data, { active }) =>
      toast.show(active ? 'Product activated' : 'Product deactivated'),
    onError: (error) => toast.show(toUserMessage(error), 'error'),
    onSettled: () => client.invalidateQueries({ queryKey: ['account', 'listings'] }),
  });
}

export function useSellerDeals(search: string) {
  const { state } = useAuth();
  const query = useInfiniteQuery({
    queryKey: ['account', 'seller-deals', search],
    queryFn: ({ pageParam }) => sellerService.listDeals(pageParam, search),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    enabled: state.status === 'authenticated',
  });

  return {
    items: query.data?.pages.flatMap((page) => page.items) ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching && !query.isFetchingNextPage,
    isLoadingMore: query.isFetchingNextPage,
    error: query.error ? toUserMessage(query.error) : null,
    loadMore: () => {
      if (query.hasNextPage && !query.isFetchingNextPage) void query.fetchNextPage();
    },
    refresh: () => void query.refetch(),
  };
}

export function useSetDealStatus() {
  const client = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ listingId, status }: { listingId: string; status: DealStatus }) =>
      sellerService.setDealStatus(listingId, status),
    onSuccess: (_data, { status }) =>
      toast.show(`Deal ${status === 'Active' ? 'activated' : 'deactivated'}`),
    onError: (error) => toast.show(toUserMessage(error), 'error'),
    onSettled: () => client.invalidateQueries({ queryKey: ['account', 'seller-deals'] }),
  });
}
