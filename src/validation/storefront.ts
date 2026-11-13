import type { ProjectInput } from '@/types/storefront';
import { isNonEmpty } from '@/utils/validation';

export type ProjectErrors = Partial<Record<keyof ProjectInput, string>>;

export function validateProject(input: ProjectInput): ProjectErrors {
  const errors: ProjectErrors = {};
  if (!isNonEmpty(input.title)) errors.title = 'Enter a project title.';
  if (!isNonEmpty(input.service)) errors.service = 'Choose the service you provided.';
  if (!isNonEmpty(input.location)) errors.location = 'Enter where the project was done.';
  return errors;
}
