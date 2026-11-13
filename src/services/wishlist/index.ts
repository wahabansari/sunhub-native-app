import { apiClient } from '@/services/api';
import { createSessionStorage } from '@/services/storage/session-storage';

import { createWishlistService } from './wishlist-service';

export const wishlistService = createWishlistService({
  api: apiClient,
  session: createSessionStorage(),
});
