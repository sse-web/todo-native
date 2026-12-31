import Constants from 'expo-constants';
import { Linking } from 'react-native';

export const APP_VERSION = Constants.expoConfig?.version ?? '1.0.1';
export const APP_VERSION_CODE =
  (Constants.expoConfig?.android?.versionCode as number | undefined) ?? 10001;
export const APP_PACKAGE_ID = Constants.expoConfig?.android?.package ?? 'sse.world.todo';

const extraUpdates = (Constants.expoConfig?.extra as {
  updates?: {
    baseUrl?: string;
    slug?: string;
    edition?: string;
  };
})?.updates;

export const SSE_STORES_BASE_URL = (
  extraUpdates?.baseUrl ?? 'https://sse-stores.vercel.app'
).replace(/\/+$/, '');
export const SSE_STORES_SLUG = extraUpdates?.slug ?? 'sse-todo';
export const SSE_STORES_EDITION = extraUpdates?.edition ?? 'full';

export interface SSEStoreUpdateAsset {
  url: string;
  size: number;
  sha256: string;
}

export interface SSEStorePatchAsset extends SSEStoreUpdateAsset {
  fromVersion: string;
  fromVersionCode: number | null;
  fromSha256: string;
  algo: string;
}

export interface SSEStoreLatestRelease {
  version: string;
  versionCode: number;
  notes: string;
  apk: SSEStoreUpdateAsset;
  patches: SSEStorePatchAsset[];
}

export interface SSEStoreUpdateResult {
  ok: boolean;
  supported: boolean;
  updateAvailable: boolean;
  tag?: string;
  latest: SSEStoreLatestRelease | null;
  error?: string;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${bytes} B`;
}

/**
 * Checks live SSE Stores (`https://sse-stores.vercel.app/api/updates/<slug>`)
 * using the exact API contract from `sse-apk-main`.
 */
export async function checkForSSEStoreUpdate(options?: {
  forceRefresh?: boolean;
}): Promise<SSEStoreUpdateResult> {
  const params = new URLSearchParams({
    edition: SSE_STORES_EDITION,
    version: APP_VERSION,
    code: String(APP_VERSION_CODE),
  });
  if (options?.forceRefresh) {
    params.set('refresh', '1');
  }

  const url = `${SSE_STORES_BASE_URL}/api/updates/${encodeURIComponent(
    SSE_STORES_SLUG,
  )}?${params.toString()}`;

  const res = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json' },
  });

  const data = (await res.json().catch(() => ({}))) as Partial<SSEStoreUpdateResult>;

  if (res.status === 404) {
    return {
      ok: false,
      supported: false,
      updateAvailable: false,
      latest: null,
      error: 'App is not published on SSE Stores yet.',
    };
  }

  if (!res.ok) {
    throw new Error(data.error || `SSE Stores responded with HTTP ${res.status}`);
  }

  return {
    ok: Boolean(data.ok),
    supported: Boolean(data.supported),
    updateAvailable: Boolean(data.updateAvailable),
    tag: data.tag,
    latest: data.latest ?? null,
    error: data.error,
  };
}

/**
 * Opens the verified SSE Stores APK download URL (302 redirect to GitHub Release asset)
 * so Android downloads and installs the signed update over the existing app.
 */
export async function openUpdateDownload(downloadUrl: string): Promise<void> {
  const target = downloadUrl.startsWith('http')
    ? downloadUrl
    : `${SSE_STORES_BASE_URL}${downloadUrl.startsWith('/') ? '' : '/'}${downloadUrl}`;
  await Linking.openURL(target);
}

export function getStoreAppPageUrl(): string {
  return `${SSE_STORES_BASE_URL}/app/${encodeURIComponent(SSE_STORES_SLUG)}`;
}
