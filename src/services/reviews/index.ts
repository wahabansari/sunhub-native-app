import { apiClient } from '@/services/api';
import { createSessionStorage } from '@/services/storage/session-storage';

import { createReviewService } from './review-service';

export const reviewService = createReviewService({
  api: apiClient,
  session: createSessionStorage(),
});
