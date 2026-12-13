import * as WebBrowser from 'expo-web-browser';

/** Opens a video or document from the media server in the in-app browser. */
export async function openMedia(url: string | undefined): Promise<void> {
  if (url && /^https:\/\//i.test(url)) await WebBrowser.openBrowserAsync(url);
}
