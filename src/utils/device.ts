const DEVICE_ID_STORAGE_KEY = 'device_id';

function createDeviceId(): string {
  // Generate a secure UUID if available, otherwise fall back to a random string
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return (
    'web-' +
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15)
  );
}

export function getDeviceId(): string {
  if (typeof window === 'undefined') return 'ssr-device';

  try {
    let deviceId = localStorage.getItem(DEVICE_ID_STORAGE_KEY);
    if (!deviceId) {
      deviceId = createDeviceId();
      localStorage.setItem(DEVICE_ID_STORAGE_KEY, deviceId);
    }
    return deviceId;
  } catch {
    // Storage blocked (private mode): a fresh id per call is still a valid header.
    return createDeviceId();
  }
}
