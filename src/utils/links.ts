const HTTP_URL = /^https?:\/\/[^\s/$.?#][^\s]*$/i;

/**
 * Carrier tracking links come from the server as free text, sometimes without a scheme. Only http(s)
 * links are returned, so a crafted value can never open another kind of URL.
 */
export function safeTrackingUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim();
  if (!text) return undefined;

  const withScheme = /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  return HTTP_URL.test(withScheme) ? withScheme : undefined;
}
