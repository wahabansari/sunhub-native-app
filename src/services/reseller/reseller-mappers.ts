import { idValue, isRecord, recordFrom, stringValue } from '@/services/catalog/catalog-normalizers';
import type { Reseller, ResellerLocation } from '@/types/reseller';

export function normalizeLocation(row: unknown): ResellerLocation | null {
  const record = recordFrom(row);
  const id = idValue(record.id, '');
  if (!id) return null;
  return {
    id,
    name: stringValue(record.name),
    address: stringValue(record.address),
    city: stringValue(record.city),
    state: stringValue(record.state),
    zip: stringValue(record.zip),
  };
}

function normalizeOne(row: unknown): Reseller | null {
  const record = recordFrom(row);
  const id = idValue(record.id, '');
  if (!id) return null;
  const rawLocations = Array.isArray(record.locations) ? record.locations : [];
  return {
    id,
    company: stringValue(record.company_name),
    contactName: stringValue(record.contact_firstname),
    email: stringValue(record.contact_email),
    locations: rawLocations
      .map(normalizeLocation)
      .filter((location): location is ResellerLocation => location !== null),
  };
}

/** The search reply: `data` is the list of services. Rows without an id are dropped. */
export function normalizeResellers(payload: unknown): Reseller[] {
  const rows = isRecord(payload) && Array.isArray(payload.data) ? payload.data : [];
  return rows.map(normalizeOne).filter((row): row is Reseller => row !== null);
}

/** One service with its locations. */
export function normalizeReseller(payload: unknown): Reseller | null {
  return normalizeOne(isRecord(payload) ? payload.data : undefined);
}
