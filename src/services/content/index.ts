import { apiClient } from '@/services/api';

import { createContentService } from './content-service';

export const contentService = createContentService({ api: apiClient });
