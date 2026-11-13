import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { businessService } from '@/services/seller';
import type { BusinessAddressInput } from '@/services/seller/business-service';

const KEY = ['account', 'business-address'] as const;

export function useBusinessAddress() {
  const { state } = useAuth();
  const query = useQuery({
    queryKey: KEY,
    queryFn: () => businessService.getAddress(),
    enabled: state.status === 'authenticated',
  });
  return {
    address: query.data ?? null,
    isLoading: query.isLoading,
    error: query.error ? toUserMessage(query.error) : null,
    refresh: () => void query.refetch(),
  };
}

export function useSaveBusinessAddress(id: string | undefined) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (input: BusinessAddressInput) => businessService.saveAddress(id, input),
    onSuccess: () => client.invalidateQueries({ queryKey: KEY }),
  });
}
