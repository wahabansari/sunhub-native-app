import { useMutation, useQuery } from '@tanstack/react-query';

import { toUserMessage } from '@/errors';
import { contentService } from '@/services/content';
import type { ContactInput } from '@/services/content/content-service';

const CONTENT_STALE_MS = 30 * 60 * 1000;

export function useFaqs() {
  const query = useQuery({
    queryKey: ['content', 'faqs'],
    queryFn: () => contentService.listFaqs(),
    staleTime: CONTENT_STALE_MS,
  });
  return {
    categories: query.data ?? [],
    isLoading: query.isLoading,
    error: query.error ? toUserMessage(query.error) : null,
    retry: () => void query.refetch(),
  };
}

export function useEvents() {
  const query = useQuery({
    queryKey: ['content', 'events'],
    queryFn: () => contentService.listEvents(),
    staleTime: CONTENT_STALE_MS,
  });
  return {
    events: query.data ?? [],
    isLoading: query.isLoading,
    isRefreshing: query.isRefetching,
    error: query.error ? toUserMessage(query.error) : null,
    retry: () => void query.refetch(),
  };
}

export function useSendContact() {
  return useMutation({ mutationFn: (input: ContactInput) => contentService.sendContact(input) });
}
