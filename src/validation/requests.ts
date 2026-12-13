import type { AdvertisingInput, CustomOrderInput, RvSurveyInput } from '@/types/discover';
import { isNonEmpty, isValidEmail, isValidUsPhone, isValidZipCode } from '@/utils/validation';

export type FieldErrors = Partial<Record<string, string>>;

export const MAX_ADDRESS = 100;

function contactErrors(input: { name: string; email: string; phone: string }): FieldErrors {
  const errors: FieldErrors = {};
  if (!isNonEmpty(input.name)) errors.name = 'Enter your name.';
  if (!isValidEmail(input.email)) errors.email = 'Enter a valid email address.';
  if (!isValidUsPhone(input.phone)) errors.phone = 'Enter a valid 10-digit phone number.';
  return errors;
}

export function validateCustomOrder(input: CustomOrderInput): FieldErrors {
  const errors = contactErrors(input);
  if (!isNonEmpty(input.title)) errors.title = 'Give your order a title.';
  if (!input.items.length) errors.items = 'Add at least one product.';
  else if (input.items.some((item) => !Number.isInteger(item.qty) || item.qty < 1)) {
    errors.items = 'Every product needs a quantity of at least 1.';
  }
  if (!input.stateName) errors.state = 'Choose a state.';
  if (!isNonEmpty(input.city)) errors.city = 'City is required.';
  if (!isValidZipCode(input.zip)) errors.zip = 'Enter a 5-digit ZIP code.';
  if (!isNonEmpty(input.address)) errors.address = 'Address is required.';
  else if (input.address.trim().length > MAX_ADDRESS) {
    errors.address = `Keep the address under ${MAX_ADDRESS} characters.`;
  }
  return errors;
}

export function validateRvSurvey(input: RvSurveyInput): FieldErrors {
  const errors = contactErrors(input);
  if (!isValidZipCode(input.zip)) errors.zip = 'Enter a 5-digit ZIP code.';
  if (!isNonEmpty(input.address)) errors.address = 'Address is required.';
  return errors;
}

export function validateAdvertising(input: AdvertisingInput): FieldErrors {
  const errors = contactErrors(input);
  if (!input.category) errors.category = 'Choose what you are interested in.';
  return errors;
}
