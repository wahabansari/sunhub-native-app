import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useToast } from '@/components/feedback/toast';
import { toUserMessage } from '@/errors';
import { useAuth } from '@/hooks/use-auth';
import { reviewService } from '@/services/reviews';
import type { ReviewInput } from '@/services/reviews/review-service';

export function useProductReviews(uuid: string) {
  return useQuery({
    queryKey: ['catalog', 'reviews', uuid],
    queryFn: () => reviewService.list(uuid),
    staleTime: 60_000,
  });
}

/** The signed-in buyer's own review of a product, when they wrote one. */
export function useMyReview(uuid: string) {
  const { state } = useAuth();
  return useQuery({
    queryKey: ['account', 'review', uuid],
    queryFn: () => reviewService.mine(uuid),
    enabled: state.status === 'authenticated',
  });
}

export function useSubmitReview(uuid: string) {
  const client = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: ({ input, existingId }: { input: ReviewInput; existingId?: string }) =>
      reviewService.submit(uuid, input, existingId),
    onSuccess: async () => {
      toast.show('Review saved');
      await Promise.all([
        client.invalidateQueries({ queryKey: ['catalog', 'reviews', uuid] }),
        client.invalidateQueries({ queryKey: ['account', 'review', uuid] }),
      ]);
    },
    onError: (error) => toast.show(toUserMessage(error), 'error'),
  });
}
