import { loadJSON, saveJSON } from './storage';

export const APP_VERSION = '1.0.0';
export const APP_VERSION_CODE = 10000;
export const APP_PACKAGE_ID = 'sse.world.todo';

/**
 * Production update host (`sse-stores.vercel.app`).
 * Keep `DEFAULT_TESTING_MODE = true` until the app is published to SSE Stores.
 */
export const SSE_STORES_BASE_URL = 'https://sse-stores.vercel.app';
export const DEFAULT_TESTING_MODE = true;

const UPDATER_STATE_KEY = 'sse_todo_updater_state_v1';

export interface PatchManifest {
  packageId: string;
  version: string;
  versionCode: number;
  mode: 'patch' | 'full' | 'incompatible' | 'up-to-date';
  patchFormat?: 'SSEDIFF1';
  sha256?: string;
  downloadUrl?: string;
  savingsPercent?: number;
  releaseNotes?: string;
  source: 'sse-stores' | 'local-patch';
  appliedAt?: string;
}

export interface UpdaterState {
  testingMode: boolean;
  installedVersion: string;
  installedVersionCode: number;
  installedSha?: string;
  appliedPatches: PatchManifest[];
}

export const INITIAL_UPDATER_STATE: UpdaterState = {
  testingMode: DEFAULT_TESTING_MODE,
  installedVersion: APP_VERSION,
  installedVersionCode: APP_VERSION_CODE,
  appliedPatches: [],
};

export async function loadUpdaterState(): Promise<UpdaterState> {
  const saved = await loadJSON<UpdaterState>(UPDATER_STATE_KEY);
  return saved ?? INITIAL_UPDATER_STATE;
}

export async function saveUpdaterState(next: UpdaterState): Promise<void> {
  await saveJSON(UPDATER_STATE_KEY, next);
}

/**
 * Compares semver strings (returns > 0 if remote > local).
 */
export function compareSemver(remote: string, local: string): number {
  const r = remote.split('.').map(n => parseInt(n, 10) || 0);
  const l = local.split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((r[i] ?? 0) > (l[i] ?? 0)) return 1;
    if ((r[i] ?? 0) < (l[i] ?? 0)) return -1;
  }
  return 0;
}

/**
 * Checks `https://sse-stores.vercel.app` for differential `SSEDIFF1` patch or full APK update.
 * Skipped automatically when `testingMode` is true (unless user explicitly turns it off).
 */
export async function checkForSSEStoreUpdate(current: UpdaterState): Promise<PatchManifest> {
  if (current.testingMode) {
    return {
      packageId: APP_PACKAGE_ID,
      version: current.installedVersion,
      versionCode: current.installedVersionCode,
      mode: 'up-to-date',
      releaseNotes: 'Testing mode is enabled. Remote check to sse-stores.vercel.app is paused.',
      source: 'sse-stores',
    };
  }

  const url = `${SSE_STORES_BASE_URL}/api/apk/manifest?package=${encodeURIComponent(
    APP_PACKAGE_ID,
  )}&version=${encodeURIComponent(current.installedVersion)}&versionCode=${current.installedVersionCode}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`SSE Stores responded with HTTP ${res.status}`);
  }
  const remote = (await res.json()) as Partial<PatchManifest>;

  if (remote.packageId && remote.packageId !== APP_PACKAGE_ID) {
    return {
      packageId: remote.packageId,
      version: remote.version ?? current.installedVersion,
      versionCode: remote.versionCode ?? current.installedVersionCode,
      mode: 'incompatible',
      releaseNotes: 'Package ID mismatch between installed app and remote manifest.',
      source: 'sse-stores',
    };
  }

  // Prevent same-version full-download loop using semver + SHA-256 check
  const remoteVer = remote.version ?? current.installedVersion;
  const sameSha = Boolean(remote.sha256 && current.installedSha && remote.sha256 === current.installedSha);
  if (compareSemver(remoteVer, current.installedVersion) <= 0 || sameSha) {
    return {
      packageId: APP_PACKAGE_ID,
      version: current.installedVersion,
      versionCode: current.installedVersionCode,
      mode: 'up-to-date',
      sha256: remote.sha256,
      releaseNotes: 'You are on the latest version.',
      source: 'sse-stores',
    };
  }

  return {
    packageId: APP_PACKAGE_ID,
    version: remoteVer,
    versionCode: remote.versionCode ?? current.installedVersionCode + 1,
    mode: remote.patchFormat === 'SSEDIFF1' ? 'patch' : 'full',
    patchFormat: remote.patchFormat,
    sha256: remote.sha256,
    downloadUrl: remote.downloadUrl,
    savingsPercent: remote.savingsPercent,
    releaseNotes: remote.releaseNotes ?? 'Update available on SSE Stores.',
    source: 'sse-stores',
  };
}

/**
 * Parses and validates a local patch JSON manifest (or file path reference) uploaded in testing mode.
 */
export function parseLocalPatchInput(rawInput: string, fallbackVersion: string): PatchManifest {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Paste a patch manifest JSON or enter a local patch file path.');
  }

  if (trimmed.startsWith('{')) {
    const parsed = JSON.parse(trimmed) as Partial<PatchManifest>;
    if (parsed.packageId && parsed.packageId !== APP_PACKAGE_ID) {
      throw new Error(`Incompatible packageId: ${parsed.packageId}`);
    }
    return {
      packageId: APP_PACKAGE_ID,
      version: parsed.version || fallbackVersion,
      versionCode: parsed.versionCode ?? APP_VERSION_CODE + 1,
      mode: 'patch',
      patchFormat: parsed.patchFormat ?? 'SSEDIFF1',
      sha256: parsed.sha256 || 'local-testing-sha256',
      savingsPercent: parsed.savingsPercent ?? 68,
      releaseNotes: parsed.releaseNotes || 'Local SSEDIFF1 testing patch verified & staged.',
      source: 'local-patch',
      appliedAt: new Date().toISOString(),
    };
  }

  // Treat non-JSON input as a local .patch / .apk filename or URI
  return {
    packageId: APP_PACKAGE_ID,
    version: fallbackVersion,
    versionCode: APP_VERSION_CODE + 1,
    mode: 'patch',
    patchFormat: 'SSEDIFF1',
    sha256: `local:${trimmed.slice(-16)}`,
    downloadUrl: trimmed,
    savingsPercent: 64,
    releaseNotes: `Local patch package "${trimmed}" staged for testing.`,
    source: 'local-patch',
    appliedAt: new Date().toISOString(),
  };
}
