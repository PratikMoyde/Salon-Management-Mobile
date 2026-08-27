# Permissions

## Status

**Implemented** (Task 3 — check-in / location).

## Libraries

| Purpose | Package |
|---------|---------|
| Permission prompts | `react-native-permissions` ^5.6 |
| GPS coordinates | `@react-native-community/geolocation` ^3.4 |

Geolocation choice documented in `ASSUMPTIONS.md`.

## When permission is requested

**On Check In button tap only** — not on screen mount. This avoids surprising users with a system dialog when opening the Check-In screen.

Flow (`src/utils/location.util.ts` → `CheckInScreen`):

1. `request(PERMISSIONS.IOS.LOCATION_WHEN_IN_USE)` / `PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION`
2. If granted → `Geolocation.getCurrentPosition` (15 s timeout, high accuracy)
3. Coordinates sent to `POST /attendance/check-in`

## Platform configuration

### iOS — `ios/SalonMobile/Info.plist`

```xml
<key>NSLocationWhenInUseUsageDescription</key>
<string>Salon CRM uses your location to verify you are at the salon when checking in.</string>
```

### iOS — `ios/Podfile`

Uses `react-native-permissions` setup script:

```ruby
node_require('react-native-permissions/scripts/setup.rb')

setup_permissions([
  'LocationWhenInUse',
])
```

Rebuild iOS (`pod install` + `yarn ios`) after changing this list.

### Android — `android/app/src/main/AndroidManifest.xml`

```xml
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
```

Runtime permission requested via `react-native-permissions` (`ACCESS_FINE_LOCATION`).

## Permission constants (code)

| Platform | Constant |
|----------|----------|
| iOS | `PERMISSIONS.IOS.LOCATION_WHEN_IN_USE` |
| Android | `PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION` |

## Edge cases handled

| Case | UI behavior |
|------|-------------|
| Granted | Proceed to GPS capture |
| Denied (can ask again) | Error state + “Try again” |
| Blocked / “Don’t ask again” (Android) | Error state + “Open Settings” (`Linking.openSettings` / `openSettings()`) |
| Location services off | Distinct “Location services off” message + Open Settings |
| GPS timeout (15 s) | Retryable timeout message |
| Backend `OUT_OF_RANGE` | Distinct warning — “Outside check-in area” (not a crash / not generic error) |
| Generic API / network error | Error state + retry |

Permission-denied and location-off paths do **not** crash the app.

## Testing location on device / emulator

| Platform | In-range coords (seed salon) | Out-of-range |
|----------|------------------------------|--------------|
| iOS Simulator | Features → Location → Custom: `19.076, 72.8777` | Custom: `19.079, 72.8777` |
| Android Emulator | Extended controls → Location | Same coords (~330 m north of salon) |

Seed prints exact coords: `SalonBackend` → `npm run seed`.
