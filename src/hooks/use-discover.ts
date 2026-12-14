import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/toast';
import { env } from '@/config/env';
import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { discoverService, requestService } from '@/services/discover';
import type {
  AdvertisingInput,
  CustomOrderInput,
  RvSurveyInput,
  StoreQuery,
} from '@/types/discover';
import type { ResultPage } from '@/types/listing';

const STALE_MS = 2 * 60 * 1000;
const SAVED_KEY = ['account', 'saved-stores'] as const;

function usePaged<T>(key: readonly unknown[], fetchPage: (page: number) => Promise<ResultPage<T>>) {
  const query = useInfiniteQuery({
    queryKey: key,
    queryFn: ({ pageParam }) => fetchPage(pageParam),
    initialPageParam: 1,
    getNextPageParam: (last) => (last.hasMore ? last.page + 1 : undefined),
    staleTime: STALE_MS,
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

export const useStoreDirectory = (filters: StoreQuery) =>
  usePaged(['stores', filters], (page) => discoverService.searchStores(filters, page));

export const useVideos = (categoryId: string, search: string) =>
  usePaged(['videos', categoryId, search], (page) =>
    discoverService.listVideos(categoryId, search, page),
  );

export const useCustomOrders = (search: string) =>
  usePaged(['custom-orders', search], (page) => discoverService.listCustomOrders(search, page));

export function useVideoCategories() {
  return useQuery({
    queryKey: ['videos', 'categories'],
    queryFn: () => discoverService.listVideoCategories(),
    staleTime: 30 * 60 * 1000,
  });
}

export function useExclusiveDeals(listingType: string) {
  // Signing in changes the answer (prices appear), so it is part of the cache key.
  const signedIn = useAuth().state.status === 'authenticated';
  const query = useQuery({
    queryKey: ['catalog', 'exclusive', listingType, signedIn],
    queryFn: () => discoverService.listExclusiveDeals(listingType),
    staleTime: STALE_MS,
  });
  return {
    deals: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useSavedStores() {
  const { state } = useAuth();
  const query = useQuery({
    queryKey: SAVED_KEY,
    queryFn: () => discoverService.savedStores(),
    enabled: state.status === 'authenticated',
  });
  return {
    stores: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useToggleSavedStore() {
  const client = useQueryClient();
  const toast = useToast();
  return useMutation({
    mutationFn: ({ storeId }: { storeId: string; wasSaved: boolean }) =>
      discoverService.toggleSavedStore(storeId),
    onSuccess: async (_result, { wasSaved }) => {
      await client.invalidateQueries({ queryKey: SAVED_KEY });
      toast.show(wasSaved ? 'Removed from saved stores' : 'Store saved');
    },
    onError: (error) => toast.show(toUserMessage(error), 'error'),
  });
}

export const useSendCustomOrder = () =>
  useMutation({
    mutationFn: (input: CustomOrderInput) =>
      requestService.sendCustomOrder(input, env.domainUrl.replace(/\/+$/, '')),
  });

export const useSendRvSurvey = () =>
  useMutation({ mutationFn: (input: RvSurveyInput) => requestService.sendRvSurvey(input) });

export const useSendAdvertising = () =>
  useMutation({ mutationFn: (input: AdvertisingInput) => requestService.sendAdvertising(input) });
