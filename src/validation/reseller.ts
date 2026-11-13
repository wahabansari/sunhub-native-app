import type { LocationInput, ResellerInput } from '@/types/reseller';
import { isNonEmpty, isValidEmail, isValidZipCode } from '@/utils/validation';

import { isUsStateCode } from './checkout';

export type ResellerErrors = Partial<Record<keyof ResellerInput, string>>;
export type LocationErrors = Partial<Record<keyof LocationInput, string>>;

export function validateReseller(input: ResellerInput): ResellerErrors {
  const errors: ResellerErrors = {};
  if (!isNonEmpty(input.company)) errors.company = 'Enter the company name.';
  if (!isNonEmpty(input.contactName)) errors.contactName = 'Enter a contact name.';
  if (!isValidEmail(input.email)) errors.email = 'Enter a valid email address.';
  return errors;
}

export function validateLocation(input: LocationInput): LocationErrors {
  const errors: LocationErrors = {};
  if (!isNonEmpty(input.name)) errors.name = 'Enter a location name.';
  if (!isNonEmpty(input.address)) errors.address = 'Enter the street address.';
  if (!isNonEmpty(input.city)) errors.city = 'Enter the city.';
  if (!isUsStateCode(input.state)) errors.state = 'Choose a state.';
  if (!isValidZipCode(input.zip)) errors.zip = 'Enter a 5-digit ZIP code.';
  return errors;
}
