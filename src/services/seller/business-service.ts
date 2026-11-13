import { API_ENDPOINTS } from '@/constants/api';
import { AppError } from '@/errors/app-error';
import type { AuthedSender } from '@/services/api/authed-sender';
import { parseSavedAddresses } from '@/services/cart/profile-mappers';
import type { SavedAddress } from '@/types/cart';
import { validateAddress } from '@/validation/checkout';

const ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

export interface BusinessAddressInput {
  address: string;
  city: string;
  state: string;
  zip: string;
}

export interface BusinessService {
  /** The business address: the newest address saved on the profile, or null when there is none. */
  getAddress(): Promise<SavedAddress | null>;
  /** Updates the given address, or adds one when there is no id yet. */
  saveAddress(id: string | undefined, input: BusinessAddressInput): Promise<void>;
}

export function createBusinessService(send: AuthedSender): BusinessService {
  return {
    async getAddress() {
      const addresses = parseSavedAddresses(
        await send<unknown>(
          { path: API_ENDPOINTS.account.addAddress },
          'Your business address could not be loaded.',
        ),
      );
      return addresses.length ? addresses[addresses.length - 1] : null;
    },

    async saveAddress(id, input) {
      if (Object.keys(validateAddress(input)).length) {
        throw new AppError('ACCOUNT_REQUEST_FAILED', 'Invalid address', {
          userMessage: 'Check the highlighted fields.',
        });
      }
      if (id !== undefined && !ID_PATTERN.test(id)) {
        throw new AppError('ACCOUNT_REQUEST_FAILED', 'Invalid id', {
          userMessage: 'That address could not be found.',
        });
      }
      const body = {
        address1: input.address.trim(),
        city: input.city.trim(),
        state: input.state,
        zip: input.zip.trim(),
        country: 'US',
      };
      await send(
        id
          ? {
              method: 'PUT',
              path: API_ENDPOINTS.account.updateAddress.replace(':id', id),
              body,
            }
          : { method: 'POST', path: API_ENDPOINTS.account.addAddress, body },
        'Your business address could not be saved.',
      );
    },
  };
}
