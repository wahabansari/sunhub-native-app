import { apiClient } from '@/services/api';
import { createAuthedSender } from '@/services/api/authed-sender';
import { createSessionStorage } from '@/services/storage/session-storage';

import { createStorefrontService } from './storefront-service';

export const storefrontService = createStorefrontService(
  apiClient,
  createAuthedSender(apiClient, createSessionStorage()),
);
