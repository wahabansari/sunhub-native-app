import * as WebBrowser from 'expo-web-browser';

import { WEB_ORIGIN } from '@/constants/info-pages';

const SAFE_PATH = /^\/[a-z0-9][a-z0-9/_-]*$/i;

/** The full address of a page on the Sunhub site, or null when the path is not a plain site path. */
export function sunhubPageUrl(path: string): string | null {
  return SAFE_PATH.test(path) ? `${WEB_ORIGIN}${path}` : null;
}

/** Opens a Sunhub website page in the in-app browser. Only paths on the Sunhub site are ever opened. */
export async function openSunhubPage(path: string): Promise<void> {
  const url = sunhubPageUrl(path);
  if (!url) return;
  await WebBrowser.openBrowserAsync(url);
}
