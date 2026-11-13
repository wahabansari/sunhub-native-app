import { apiClient, brokerApiClient } from '@/services/api';
import { createAuthedSender } from '@/services/api/authed-sender';
import { createSessionStorage } from '@/services/storage/session-storage';

import { createBusinessService } from './business-service';
import { createSellerService } from './seller-service';

const session = createSessionStorage();

export const sellerService = createSellerService({
  api: apiClient,
  broker: brokerApiClient,
  session,
});

export const businessService = createBusinessService(createAuthedSender(apiClient, session));
