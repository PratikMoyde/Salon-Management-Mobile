import Geolocation from '@react-native-community/geolocation';
import {Linking, Platform} from 'react-native';
import {
  check,
  openSettings,
  PERMISSIONS,
  request,
  RESULTS,
  type PermissionStatus,
} from 'react-native-permissions';

const LOCATION_TIMEOUT_MS = 15000;

export type LocationPermissionOutcome =
  | {kind: 'granted'}
  | {kind: 'denied'; message: string}
  | {kind: 'blocked'; message: string};

export type LocationCaptureOutcome =
  | {kind: 'success'; latitude: number; longitude: number}
  | {kind: 'denied'; message: string}
  | {kind: 'services_off'; message: string}
  | {kind: 'timeout'; message: string}
  | {kind: 'unavailable'; message: string};

function locationPermission() {
  return Platform.OS === 'ios'
    ? PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
    : PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION;
}

function permissionMessage(status: PermissionStatus): string {
  if (status === RESULTS.BLOCKED) {
    return 'Location access is blocked. Open Settings to allow location for check-in.';
  }
  return 'Location permission is required to check in at the salon.';
}

export async function requestForegroundLocationPermission(): Promise<LocationPermissionOutcome> {
  const permission = locationPermission();
  const current = await check(permission);

  if (current === RESULTS.GRANTED || current === RESULTS.LIMITED) {
    return {kind: 'granted'};
  }

  const next = await request(permission);

  if (next === RESULTS.GRANTED || next === RESULTS.LIMITED) {
    return {kind: 'granted'};
  }

  if (next === RESULTS.BLOCKED) {
    return {kind: 'blocked', message: permissionMessage(next)};
  }

  return {kind: 'denied', message: permissionMessage(next)};
}

export async function openAppSettings(): Promise<void> {
  try {
    await openSettings();
  } catch {
    await Linking.openSettings();
  }
}

export function getCurrentCoordinates(): Promise<LocationCaptureOutcome> {
  return new Promise(resolve => {
    Geolocation.getCurrentPosition(
      position => {
        resolve({
          kind: 'success',
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
        });
      },
      error => {
        if (error.code === 1) {
          resolve({
            kind: 'denied',
            message: 'Location permission is required to check in at the salon.',
          });
          return;
        }

        if (error.code === 2) {
          resolve({
            kind: 'services_off',
            message:
              'Location services appear to be turned off. Enable them in Settings and try again.',
          });
          return;
        }

        if (error.code === 3) {
          resolve({
            kind: 'timeout',
            message:
              'Could not determine your location in time. Move to an open area and try again.',
          });
          return;
        }

        resolve({
          kind: 'unavailable',
          message:
            error.message ||
            'Unable to read your current location. Please try again.',
        });
      },
      {
        enableHighAccuracy: true,
        timeout: LOCATION_TIMEOUT_MS,
        maximumAge: 0,
      },
    );
  });
}
