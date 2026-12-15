export const CURRENT_VERSION_CODE = 3;
export const CURRENT_VERSION = '1.0.3';

const VERSION_MANIFEST_URL =
  'https://raw.githubusercontent.com/varunst26official-alt/party-hub-expo/master/version.json';

const ALLOWED_APK_PREFIX =
  'https://github.com/varunst26official-alt/party-hub-expo/';

export interface AppUpdateInfo {
  versionCode: number;
  version: string;
  apkUrl: string;
  notes?: string;
}

/**
 * Checks GitHub for a newer APK release. Silently returns null when offline
 * or if the remote manifest is unavailable/invalid.
 */
export async function checkForAppUpdate(timeoutMs = 4000): Promise<AppUpdateInfo | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const res = await fetch(`${VERSION_MANIFEST_URL}?t=${Date.now()}`, {
      signal: controller.signal,
      headers: { 'Cache-Control': 'no-cache' },
    });
    if (!res.ok) return null;

    const data: unknown = await res.json();
    if (!data || typeof data !== 'object') return null;

    const record = data as Record<string, unknown>;
    const versionCode = typeof record.versionCode === 'number' ? record.versionCode : 0;
    const version = typeof record.version === 'string' ? record.version : '';
    const apkUrl = typeof record.apkUrl === 'string' ? record.apkUrl : '';
    const notes = typeof record.notes === 'string' ? record.notes : undefined;

    if (
      versionCode <= CURRENT_VERSION_CODE ||
      !version ||
      !apkUrl.startsWith(ALLOWED_APK_PREFIX)
    ) {
      return null;
    }

    return { versionCode, version, apkUrl, notes };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
