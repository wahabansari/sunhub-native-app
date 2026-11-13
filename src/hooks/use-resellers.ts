import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { resellerService } from '@/services/reseller';
import type { LocationInput, ResellerInput } from '@/types/reseller';

const LIST_KEY = ['account', 'resellers'] as const;

export function useResellers() {
  const { state } = useAuth();
  const query = useQuery({
    queryKey: LIST_KEY,
    queryFn: () => resellerService.list(),
    enabled: state.status === 'authenticated',
  });
  return {
    items: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useReseller(id: string | undefined) {
  const { state } = useAuth();
  const query = useQuery({
    queryKey: [...LIST_KEY, id],
    queryFn: () => resellerService.get(id ?? ''),
    enabled: state.status === 'authenticated' && Boolean(id),
  });
  return {
    reseller: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useSaveReseller(id: string | undefined) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: ResellerInput) =>
      id ? resellerService.update(id, input) : resellerService.create(input),
    onSuccess: () => client.invalidateQueries({ queryKey: LIST_KEY }),
  });
}

export function useRemoveReseller() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resellerService.remove(id),
    onSuccess: () => client.invalidateQueries({ queryKey: LIST_KEY }),
  });
}

export function useSaveLocation(resellerId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: string; input: LocationInput }) =>
      id
        ? resellerService.updateLocation(id, resellerId, input)
        : resellerService.addLocation(resellerId, input),
    onSuccess: () => client.invalidateQueries({ queryKey: [...LIST_KEY, resellerId] }),
  });
}

export function useRemoveLocation(resellerId: string) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => resellerService.removeLocation(id),
    onSuccess: () => client.invalidateQueries({ queryKey: [...LIST_KEY, resellerId] }),
  });
}
