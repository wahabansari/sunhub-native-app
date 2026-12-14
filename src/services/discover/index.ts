import { apiClient, brokerApiClient } from '@/services/api';
import { createAuthedSender } from '@/services/api/authed-sender';
import { createSessionStorage } from '@/services/storage/session-storage';

import { createDiscoverService } from './discover-service';
import { createRequestService } from './request-service';

const session = createSessionStorage();

export const discoverService = createDiscoverService(
  apiClient,
  createAuthedSender(apiClient, session),
  brokerApiClient,
  async () => (await session.read())?.accessToken ?? null,
);

export const requestService = createRequestService(apiClient, session);
