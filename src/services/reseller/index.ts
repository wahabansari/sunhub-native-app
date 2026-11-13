import { apiClient } from '@/services/api';
import { createAuthedSender } from '@/services/api/authed-sender';
import { createSessionStorage } from '@/services/storage/session-storage';

import { createResellerService } from './reseller-service';

export const resellerService = createResellerService(
  createAuthedSender(apiClient, createSessionStorage()),
);
