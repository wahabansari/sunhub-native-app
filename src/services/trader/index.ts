import { brokerApiClient } from '@/services/api';
import { createSessionStorage } from '@/services/storage/session-storage';

import { createTraderService } from './trader-service';

export const traderService = createTraderService({
  broker: brokerApiClient,
  session: createSessionStorage(),
});
