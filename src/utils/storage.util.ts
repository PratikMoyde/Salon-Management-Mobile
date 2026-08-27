import * as Keychain from 'react-native-keychain';

/**
 * Secure JWT storage via Keychain (iOS) / Keystore (Android).
 * Passwords are never stored.
 */
const KEYCHAIN_SERVICE = 'salon_crm_auth_token';

export async function getStoredToken(): Promise<string | null> {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: KEYCHAIN_SERVICE,
    });
    if (credentials && typeof credentials.password === 'string') {
      return credentials.password;
    }
    return null;
  } catch {
    return null;
  }
}

export async function setStoredToken(token: string): Promise<void> {
  await Keychain.setGenericPassword('auth', token, {
    service: KEYCHAIN_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function clearStoredToken(): Promise<void> {
  try {
    await Keychain.resetGenericPassword({service: KEYCHAIN_SERVICE});
  } catch {
    // no-op
  }
}
