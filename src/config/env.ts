import Config from 'react-native-config';

/**
 * Typed wrapper around react-native-config.
 * Native builds inject values from the root `.env` file.
 */
const API_URL = Config.API_URL?.trim() ?? '';

if (__DEV__ && !API_URL) {
  // Fail loudly in development so misconfigured native builds are obvious.
  console.warn(
    '[env] API_URL is empty. Ensure `.env` exists and native rebuild was run after changing it.',
  );
}

export const env = {
  API_URL,
} as const;
