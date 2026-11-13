import { AppError } from '@/errors/app-error';
import type { AuthedSender } from '@/services/api/authed-sender';
import type { LocationInput, Reseller, ResellerInput } from '@/types/reseller';
import { validateLocation, validateReseller } from '@/validation/reseller';

import { normalizeReseller, normalizeResellers } from './reseller-mappers';

const RESELLERS_PATH = '/client/resellers';
const LOCATIONS_PATH = '/client/locations';
const ID_PATTERN = /^[A-Za-z0-9_-]{1,40}$/;

export interface ResellerService {
  list(): Promise<Reseller[]>;
  get(id: string): Promise<Reseller>;
  create(input: ResellerInput): Promise<void>;
  update(id: string, input: ResellerInput): Promise<void>;
  remove(id: string): Promise<void>;
  addLocation(resellerId: string, input: LocationInput): Promise<void>;
  updateLocation(id: string, resellerId: string, input: LocationInput): Promise<void>;
  removeLocation(id: string): Promise<void>;
}

function failure(message: string, userMessage: string): AppError {
  return new AppError('ACCOUNT_REQUEST_FAILED', message, { userMessage });
}

function assertId(id: string): void {
  if (!ID_PATTERN.test(id)) throw failure('Invalid id', 'That item could not be found.');
}

function resellerBody(input: ResellerInput) {
  return {
    contact_firstname: input.contactName.trim(),
    contact_email: input.email.trim(),
    company_name: input.company.trim(),
  };
}

function locationBody(resellerId: string, input: LocationInput) {
  return {
    name: input.name.trim(),
    address: input.address.trim(),
    unit: 0,
    city: input.city.trim(),
    state: input.state,
    zip: input.zip.trim(),
    country: 'US',
    is_active: 1,
    reseller_id: resellerId,
  };
}

export function createResellerService(send: AuthedSender): ResellerService {
  return {
    async list() {
      return normalizeResellers(
        await send<unknown>(
          { method: 'POST', path: `${RESELLERS_PATH}/search`, body: {} },
          'Your fulfillment services could not be loaded.',
        ),
      );
    },

    async get(id) {
      assertId(id);
      const query = encodeURIComponent('["locations"]');
      const reseller = normalizeReseller(
        await send<unknown>(
          { path: `${RESELLERS_PATH}/${id}?with=${query}` },
          'This fulfillment service could not be loaded.',
        ),
      );
      if (!reseller) throw failure('Reseller missing', 'This fulfillment service was not found.');
      return reseller;
    },

    async create(input) {
      if (Object.keys(validateReseller(input)).length) {
        throw failure('Invalid reseller', 'Check the highlighted fields.');
      }
      await send(
        { method: 'POST', path: RESELLERS_PATH, body: resellerBody(input) },
        'The fulfillment service could not be added. The company name may already be taken.',
      );
    },

    async update(id, input) {
      assertId(id);
      if (Object.keys(validateReseller(input)).length) {
        throw failure('Invalid reseller', 'Check the highlighted fields.');
      }
      await send(
        { method: 'PUT', path: `${RESELLERS_PATH}/${id}`, body: resellerBody(input) },
        'The fulfillment service could not be updated. The company name may already be taken.',
      );
    },

    async remove(id) {
      assertId(id);
      await send(
        { method: 'DELETE', path: `${RESELLERS_PATH}/${id}/delete` },
        'The fulfillment service could not be removed.',
      );
    },

    async addLocation(resellerId, input) {
      assertId(resellerId);
      if (Object.keys(validateLocation(input)).length) {
        throw failure('Invalid location', 'Check the highlighted fields.');
      }
      await send(
        { method: 'POST', path: LOCATIONS_PATH, body: locationBody(resellerId, input) },
        'The location could not be added.',
      );
    },

    async updateLocation(id, resellerId, input) {
      assertId(id);
      assertId(resellerId);
      if (Object.keys(validateLocation(input)).length) {
        throw failure('Invalid location', 'Check the highlighted fields.');
      }
      await send(
        { method: 'PUT', path: `${LOCATIONS_PATH}/${id}`, body: locationBody(resellerId, input) },
        'The location could not be updated.',
      );
    },

    async removeLocation(id) {
      assertId(id);
      await send(
        { method: 'DELETE', path: `${LOCATIONS_PATH}/${id}/delete` },
        'The location could not be removed.',
      );
    },
  };
}
