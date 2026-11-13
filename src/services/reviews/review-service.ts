import { API_ENDPOINTS } from '@/constants/api';
import { AppError, isAppError } from '@/errors/app-error';
import type { ApiClient, ApiRequestOptions } from '@/services/api/api-client';
import {
  idValue,
  isRecord,
  numberValue,
  stringValue,
} from '@/services/catalog/catalog-normalizers';
import type { SessionStorage } from '@/services/storage/session-storage';

const PRODUCT_UUID = /^[A-Za-z0-9_-]{1,40}$/;
const REVIEW_ID = /^[0-9]{1,12}$/;
const REVIEW_FIELDS = ['id', 'fullname', 'comment', 'rate', 'created_at', 'updated_at'];
export const MAX_COMMENT_LENGTH = 1000;

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date?: string;
}

export interface ReviewInput {
  rating: number;
  comment: string;
}

export interface ReviewService {
  list(uuid: string): Promise<Review[]>;
  mine(uuid: string): Promise<Review | null>;
  submit(uuid: string, input: ReviewInput, existingId?: string): Promise<void>;
}

export interface ReviewServiceDependencies {
  api: ApiClient;
  session: SessionStorage;
}

export function normalizeReviews(payload: unknown): Review[] {
  const data = isRecord(payload) ? payload.data : undefined;
  const rows = Array.isArray(data) ? data.filter(isRecord) : [];

  return rows
    .map((row, index) => ({
      id: idValue(row.id, `review-${index}`),
      author: stringValue(row.fullname, 'Verified buyer'),
      rating: Math.min(5, Math.max(0, numberValue(row.rate, 0))),
      comment: stringValue(row.comment),
      date: stringValue(row.created_at) || undefined,
    }))
    .filter((review) => review.rating > 0 || review.comment);
}

function failure(message: string, userMessage: string, status?: number): AppError {
  return new AppError('ACCOUNT_REQUEST_FAILED', message, { status, userMessage });
}

export function createReviewService({ api, session }: ReviewServiceDependencies): ReviewService {
  function assertUuid(uuid: string): void {
    if (!PRODUCT_UUID.test(uuid)) {
      throw failure('Invalid product id', 'That product is not available.');
    }
  }

  async function request<T>(options: ApiRequestOptions, fallback: string): Promise<T> {
    try {
      return await api.request<T>(options);
    } catch (error) {
      if (
        isAppError(error) &&
        error.status !== undefined &&
        error.status < 500 &&
        error.status !== 401
      ) {
        throw failure(
          'Review request was rejected',
          error.serverMessages[0] ?? fallback,
          error.status,
        );
      }
      throw error;
    }
  }

  async function authed(): Promise<string> {
    const stored = await session.read();
    if (!stored) {
      throw new AppError('AUTH_INVALID_SESSION', 'No session', {
        userMessage: 'Please sign in to review this product.',
      });
    }
    return stored.accessToken;
  }

  return {
    async list(uuid) {
      assertUuid(uuid);
      const payload = await request<unknown>(
        {
          method: 'POST',
          path: API_ENDPOINTS.catalog.reviewList.replace(':uuid', uuid),
          body: { fields: REVIEW_FIELDS, with: ['owner'] },
        },
        'Reviews could not be loaded.',
      );
      return normalizeReviews(payload);
    },

    async mine(uuid) {
      assertUuid(uuid);
      const payload = await request<unknown>(
        {
          method: 'POST',
          path: API_ENDPOINTS.catalog.myReviews.replace(':uuid', uuid),
          body: { fields: REVIEW_FIELDS, with: ['owner'] },
          token: await authed(),
        },
        'Your review could not be loaded.',
      );
      return normalizeReviews(payload)[0] ?? null;
    },

    async submit(uuid, input, existingId) {
      assertUuid(uuid);
      const comment = input.comment.trim().slice(0, MAX_COMMENT_LENGTH);
      const rating = Math.round(input.rating);
      if (rating < 1 || rating > 5) {
        throw failure('Rating missing', 'Choose a rating from 1 to 5 stars.');
      }
      if (!comment) throw failure('Comment missing', 'Write a few words about the product.');
      if (existingId !== undefined && !REVIEW_ID.test(existingId)) {
        throw failure('Invalid review id', 'That review could not be found.');
      }

      const base = API_ENDPOINTS.catalog.addReview.replace(':uuid', uuid);
      const payload = await request<unknown>(
        {
          method: existingId ? 'PUT' : 'POST',
          path: existingId ? `${base}/${existingId}` : base,
          body: { rate: rating, comment },
          token: await authed(),
        },
        'Your review could not be saved.',
      );
      const status = isRecord(payload) ? payload.status : undefined;
      if (status === 0 || status === false) {
        throw failure('Review rejected', 'Your review could not be saved.');
      }
    },
  };
}
