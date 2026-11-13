import { AppError, isAppError } from '@/errors/app-error';
import type { ApiClient } from '@/services/api/api-client';
import type { AuthedSender } from '@/services/api/authed-sender';
import type { Project, ProjectInput, Store } from '@/types/storefront';
import { validateProject } from '@/validation/storefront';

import { normalizeProjects, normalizeStore } from './storefront-mappers';

const STORE_PATH = '/client/store/front/list';
const PROJECTS_PATH = '/client/work/history';
const NUMERIC_ID = /^\d{1,12}$/;

const STORE_FIELDS = [
  'id',
  'user_id',
  'name',
  'email',
  'website',
  'phone',
  'address',
  'zip',
  'title',
  'subtitle',
  'about',
  'company_vision',
  'seller_detail_services',
  'seller_detail_coverage_area',
  'profile_images',
  'background_images',
  'uuid',
];
const STORE_WITH = [
  'seller_detail_services',
  'seller_detail_coverage_area',
  'profile_images',
  'background_images',
];
const PROJECT_FIELDS = [
  'id',
  'user_id',
  'title',
  'service_type',
  'category',
  'location',
  'description',
  'images',
];

export interface StorefrontService {
  getStore(sellerId: string): Promise<Store | null>;
  listProjects(sellerId: string): Promise<Project[]>;
  getProject(projectId: string): Promise<Project | null>;
  addProject(input: ProjectInput): Promise<void>;
  updateProject(projectId: string, input: ProjectInput): Promise<void>;
  deleteProject(projectId: string): Promise<void>;
}

function failure(message: string, userMessage: string): AppError {
  return new AppError('ACCOUNT_REQUEST_FAILED', message, { userMessage });
}

function assertNumericId(id: string): number {
  if (!NUMERIC_ID.test(id)) throw failure('Invalid id', 'That page could not be found.');
  return Number(id);
}

/** Query values are JSON arrays in the URL; every piece is encoded. */
const json = (value: unknown) => encodeURIComponent(JSON.stringify(value));

function projectBody(input: ProjectInput) {
  return {
    title: input.title.trim(),
    service_type: input.service,
    category: input.category,
    location: input.location.trim(),
    description: input.description.trim(),
  };
}

export function createStorefrontService(api: ApiClient, send: AuthedSender): StorefrontService {
  /** Storefront pages are public: no sign-in, and a rejected request never signs anyone out. */
  async function read(path: string, fallback: string): Promise<unknown> {
    try {
      return await api.request<unknown>({ path });
    } catch (error) {
      if (isAppError(error) && error.status !== undefined && error.status < 500) {
        throw failure('Storefront request was rejected', error.serverMessages[0] ?? fallback);
      }
      throw error;
    }
  }

  const projectQuery = (where: unknown) =>
    `${PROJECTS_PATH}/list?where=${json(where)}&fields=${json(PROJECT_FIELDS)}&with=${json(['images'])}`;

  return {
    async getStore(sellerId) {
      const id = assertNumericId(sellerId);
      const where = json([
        ['user_id', id],
        ['is_enable', 1],
      ]);
      return normalizeStore(
        await read(
          `${STORE_PATH}?where=${where}&fields=${json(STORE_FIELDS)}&with=${json(STORE_WITH)}`,
          'This storefront could not be loaded.',
        ),
      );
    },

    async listProjects(sellerId) {
      const id = assertNumericId(sellerId);
      return normalizeProjects(
        await read(projectQuery(['user_id', id]), 'The projects could not be loaded.'),
      );
    },

    async getProject(projectId) {
      const id = assertNumericId(projectId);
      const projects = normalizeProjects(
        await read(projectQuery(['id', id]), 'This project could not be loaded.'),
      );
      return projects[0] ?? null;
    },

    async addProject(input) {
      if (Object.keys(validateProject(input)).length) {
        throw failure('Invalid project', 'Check the highlighted fields.');
      }
      await send(
        { method: 'POST', path: `${PROJECTS_PATH}/create`, body: projectBody(input) },
        'The project could not be added.',
      );
    },

    async updateProject(projectId, input) {
      const id = assertNumericId(projectId);
      if (Object.keys(validateProject(input)).length) {
        throw failure('Invalid project', 'Check the highlighted fields.');
      }
      await send(
        { method: 'POST', path: `${PROJECTS_PATH}/update`, body: { ...projectBody(input), id } },
        'The project could not be updated.',
      );
    },

    async deleteProject(projectId) {
      const id = assertNumericId(projectId);
      await send(
        { method: 'POST', path: `${PROJECTS_PATH}/delete`, body: { id } },
        'The project could not be removed.',
      );
    },
  };
}
