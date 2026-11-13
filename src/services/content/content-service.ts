import { API_ENDPOINTS } from '@/constants/api';
import { AppError, isAppError } from '@/errors/app-error';
import type { ApiClient } from '@/services/api/api-client';
import {
  idValue,
  isRecord,
  numberValue,
  stringValue,
} from '@/services/catalog/catalog-normalizers';
import { safeTrackingUrl } from '@/utils/links';

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export interface FaqCategory {
  id: string;
  name: string;
  faqs: FaqEntry[];
}

export interface SunhubEvent {
  id: string;
  title: string;
  organizer?: string;
  subtitle?: string;
  description?: string;
  imageUrl?: string;
  month?: string;
  startDay?: number;
  endDay?: number;
  registerUrl?: string;
}

export interface ContactInput {
  fullName: string;
  email: string;
  phone: string;
  company?: string;
  subject: string;
  message: string;
  additionalDetail?: string;
}

export interface ContentService {
  listFaqs(): Promise<FaqCategory[]>;
  listEvents(): Promise<SunhubEvent[]>;
  sendContact(input: ContactInput): Promise<void>;
}

/** FAQ answers can carry simple HTML; only the text is shown. */
function plain(value: unknown): string {
  return stringValue(value)
    .replace(/<\s*br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#39;|&rsquo;/g, "'")
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function normalizeFaqs(payload: unknown): FaqCategory[] {
  const data = isRecord(payload) ? payload.data : undefined;
  const rows = Array.isArray(data) ? data.filter(isRecord) : [];
  const categories: FaqCategory[] = [];

  for (const row of rows) {
    const faqs = (Array.isArray(row.faqs) ? row.faqs.filter(isRecord) : [])
      .filter((faq) => numberValue(faq.status, 1) !== 0)
      .sort((a, b) => numberValue(a.order_by) - numberValue(b.order_by))
      .map((faq, index) => ({
        id: idValue(faq.id, `faq-${index}`),
        question: plain(faq.question),
        answer: plain(faq.answer),
      }))
      .filter((faq) => faq.question && faq.answer);

    if (faqs.length) {
      categories.push({
        id: idValue(row.id, `cat-${categories.length}`),
        name: stringValue(row.name, 'General'),
        faqs,
      });
    }
  }
  return categories;
}

export function normalizeEvents(payload: unknown): SunhubEvent[] {
  const data = isRecord(payload) ? payload.data : undefined;
  const rows = Array.isArray(data) ? data.filter(isRecord) : [];
  const events: SunhubEvent[] = [];

  rows.forEach((row, index) => {
    const title = stringValue(row.event_title);
    if (!title) return;
    const register = numberValue(row.register_now_url_active, 1)
      ? safeTrackingUrl(row.register_now_url)
      : undefined;

    events.push({
      id: idValue(row.id, `event-${index}`),
      title,
      organizer: stringValue(row.organized_by) || undefined,
      subtitle: plain(row.event_subtitle) || undefined,
      description: plain(row.event_description) || undefined,
      imageUrl: safeTrackingUrl(row.event_image),
      month: stringValue(row.event_month_name) || undefined,
      startDay: numberValue(row.event_start_date) || undefined,
      endDay: numberValue(row.event_end_date) || undefined,
      registerUrl: register,
    });
  });
  return events;
}

export function createContentService({ api }: { api: ApiClient }): ContentService {
  return {
    async listFaqs() {
      const payload = await api.request<unknown>({
        method: 'POST',
        path: API_ENDPOINTS.content.faqCategories,
        body: {
          fields: ['id', 'name', 'order_by', 'status', 'created_at'],
          with: ['faqs'],
          where: [['status', 1]],
          limit: 20,
        },
      });
      return normalizeFaqs(payload);
    },

    async listEvents() {
      const payload = await api.request<unknown>({
        method: 'POST',
        path: API_ENDPOINTS.content.events,
        body: {
          page: 1,
          limit: 15,
          fields: [
            'id',
            'event_title',
            'organized_by',
            'event_subtitle',
            'event_description',
            'event_start_date',
            'event_end_date',
            'event_image',
            'event_month_name',
            'register_now_url',
            'register_now_url_active',
            'event_active',
          ],
          where: [['event_active', 1]],
          orderby: { id: 'DESC' },
        },
      });
      return normalizeEvents(payload);
    },

    async sendContact(input) {
      const phone = input.phone.replace(/\D/g, '');
      try {
        await api.request<unknown>({
          method: 'POST',
          path: API_ENDPOINTS.content.contact,
          body: {
            full_name: input.fullName.trim(),
            phone,
            email: input.email.trim(),
            company: input.company?.trim() ?? '',
            subject: input.subject,
            message: input.message.trim(),
            additional_detail: input.additionalDetail?.trim() ?? '',
          },
        });
      } catch (error) {
        if (isAppError(error) && error.status !== undefined && error.status < 500) {
          throw new AppError('ACCOUNT_REQUEST_FAILED', 'Contact request was rejected', {
            status: error.status,
            userMessage:
              error.serverMessages[0] ?? 'Your message could not be sent. Please try again.',
            fieldErrors: error.fieldErrors,
          });
        }
        throw error;
      }
    },
  };
}
