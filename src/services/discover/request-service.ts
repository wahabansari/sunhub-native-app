import { AppError, isAppError } from '@/errors/app-error';
import type { ApiClient } from '@/services/api/api-client';
import type { SessionStorage } from '@/services/storage/session-storage';
import { isRecord } from '@/services/catalog/catalog-normalizers';
import type { AdvertisingInput, CustomOrderInput, RvSurveyInput } from '@/types/discover';
import { formatUsPhone } from '@/utils/auth-links';
import {
  type FieldErrors,
  validateAdvertising,
  validateCustomOrder,
  validateRvSurvey,
} from '@/validation/requests';

const CUSTOM_ORDER_PATH = '/client/custom/order/create';
const RV_PATH = '/client/rv/surveys';
const ADVERTISING_PATH = '/client/ad-marketing-offering';
const FAILED = 'Your request could not be sent. Please try again.';

const digits = (value: string) => value.replace(/\D/g, '');

function failure(message: string, userMessage: string, status?: number): AppError {
  return new AppError('ACCOUNT_REQUEST_FAILED', message, { status, userMessage });
}

function assertValid(errors: FieldErrors): void {
  const first = Object.values(errors)[0];
  if (first) throw failure('Invalid request', first);
}

export interface RequestService {
  sendCustomOrder(input: CustomOrderInput, webOrigin: string): Promise<void>;
  sendRvSurvey(input: RvSurveyInput): Promise<void>;
  sendAdvertising(input: AdvertisingInput): Promise<void>;
}

/** The public lead forms. Guests can send them; a signed-in user's token goes along when present. */
export function createRequestService(api: ApiClient, session: SessionStorage): RequestService {
  async function submit(path: string, body: Record<string, unknown>): Promise<void> {
    const stored = await session.read();
    let payload: unknown;
    try {
      payload = await api.request<unknown>({
        method: 'POST',
        path,
        body,
        token: stored?.accessToken,
      });
    } catch (error) {
      if (isAppError(error) && error.status !== undefined && error.status < 500) {
        if (error.status === 401) throw error;
        throw failure('Request rejected', error.serverMessages[0] ?? FAILED, error.status);
      }
      throw error;
    }
    if (isRecord(payload) && (payload.status === 0 || payload.status === false)) {
      const message = typeof payload.message === 'string' && payload.message;
      throw failure('Request failed', message || FAILED);
    }
  }

  return {
    async sendCustomOrder(input, webOrigin) {
      assertValid(validateCustomOrder(input));
      await submit(CUSTOM_ORDER_PATH, {
        order_title: input.title.trim(),
        items: input.items.map((item) => ({
          item_id: item.itemId,
          product_name: item.name.trim(),
          qty: item.qty,
          description: item.description?.trim() || undefined,
          url: item.itemId ? `${webOrigin}/shop/product/${item.itemId}` : undefined,
        })),
        state: input.stateName,
        city: input.city.trim(),
        zip: input.zip.trim(),
        address: input.address.trim(),
        user_name: input.name.trim(),
        user_email: input.email.trim(),
        user_phone: digits(input.phone),
        user_company: input.company.trim(),
        additional_information: input.notes.trim(),
      });
    },

    async sendRvSurvey(input) {
      assertValid(validateRvSurvey(input));
      await submit(RV_PATH, {
        full_name: input.name.trim(),
        email: input.email.trim(),
        phone: digits(input.phone),
        zip_code: input.zip.trim(),
        address: input.address.trim(),
        message: input.message.trim(),
        description: JSON.stringify(input.answers),
      });
    },

    async sendAdvertising(input) {
      assertValid(validateAdvertising(input));
      await submit(ADVERTISING_PATH, {
        full_name: input.name.trim(),
        email: input.email.trim(),
        phone: formatUsPhone(input.phone),
        company_name: input.company.trim(),
        offering_category: input.category,
        advertising_budget: input.budget.trim(),
        additional_details: input.details.trim(),
      });
    },
  };
}
