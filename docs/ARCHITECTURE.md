# Architecture

## Overview

Bare **React Native CLI 0.87** app (not Expo) with four screens: Login, Dashboard, Check-In, and Today’s Appointments. Integrates with the existing `SalonBackend` Express API on port **4000**. No mocked production data — all screens consume live backend responses.

**Scope:** Minimal mobile slice by design (assessment). No appointment create/edit, offline queue, push notifications, or client management on mobile.

## Navigation

```
App.tsx
  SafeAreaProvider
    AuthProvider
      RootNavigator (NavigationContainer)
        isLoading → LoadingState "Restoring session…"
        isAuthenticated → AppStack
        !isAuthenticated → AuthStack
```

```
AppStack (native stack)
├── Dashboard         (header: Sign out)
├── CheckIn
└── Appointments      (title: Today's Appointments)

AuthStack
└── Login             (header hidden)
```

Auth switch driven by `useAuth().isAuthenticated` (`Boolean(user && token)`).

## Screen list

| Screen | File | Data sources |
|--------|------|--------------|
| Login | `src/screens/LoginScreen.tsx` | `POST /auth/login` |
| Dashboard | `src/screens/DashboardScreen.tsx` | `GET /dashboard` |
| Check-In | `src/screens/CheckInScreen.tsx` | Device GPS → `POST /attendance/check-in` |
| Appointments | `src/screens/AppointmentsScreen.tsx` | `GET /appointments?date=<today UTC>` (read-only) |

## Role behavior (backend-enforced)

| Role | Dashboard | Appointments | Check-in |
|------|-----------|--------------|----------|
| `SALON_OWNER` | Tenant salon stats | Salon-scoped list | Allowed |
| `RECEPTIONIST` | Tenant salon stats | Salon-scoped list | Allowed |
| `SUPER_ADMIN` | Cross-salon summary | **403** (no mobile tenant) | **403** |

Mobile displays backend errors for forbidden routes — no client-side role routing beyond what the API returns. Tenant isolation is **server-side**; salon users never receive another salon’s `salonId` in list payloads (verified via curl).

## State management

- `AuthContext` + `useAuth` — JWT session (Keychain/Keystore), login/logout, boot restore via `GET /auth/me`
- Screen-local `useState` for fetch loading/error/data
- `notifyDashboardRefresh()` event bus after successful check-in

No Redux.

## API client flow

```
src/config/env.ts          →  API_URL from react-native-config
src/api/client.ts          →  axios.create({ baseURL, timeout: 15000 })
request interceptor        →  Keychain token → Authorization: Bearer …
response interceptor       →  401 (non-login) → clear Keychain → notifySessionExpired → logout
src/api/*.api.ts           →  typed wrappers per endpoint
```

### Endpoints called by the app

| Method | Path | Module |
|--------|------|--------|
| POST | `/auth/login` | `auth.api.ts` |
| GET | `/auth/me` | `auth.api.ts` |
| GET | `/dashboard` | `dashboard.api.ts` |
| GET | `/appointments` | `appointment.api.ts` |
| POST | `/attendance/check-in` | `attendance.api.ts` |
| GET | `/attendance/today` | `attendance.api.ts` (available; dashboard uses `/dashboard` attendance block) |

Cross-checked against `SalonBackend/docs/API_REFERENCE.md`.

## Geo-fencing

**No client-side distance/radius calculation.** Check-In sends raw `{ latitude, longitude }`; the backend applies Haversine against stored salon coordinates and returns success or `403 OUT_OF_RANGE`.

## Error handling

- `src/utils/error.util.ts` mirrors web `Salon/src/utils/error.utils.ts`
- Network offline / timeout → user-facing retry message (no silent hang; screens exit loading in `finally`)
- `401` mid-session → interceptor logout → Login (not stuck spinner)
- `ErrorState` / `LoadingState` / `EmptyState` shared across screens

## Security

- Token: `react-native-keychain` (service `salon_crm_auth_token`) — **not** AsyncStorage
- Password never persisted
- Logout clears Keychain client-side; backend has no revoke endpoint (JWT valid until expiry)

## Theme & layout

- Tokens: `src/theme/theme.ts`
- Breakpoints: `src/hooks/useResponsive.ts` (`≤360`, `≥430`, `≥768`)
- Shell: `ScreenContainer` (safe areas all edges)
- Surfaces: `ResponsiveCard`

## Native modules

| Package | Purpose |
|---------|---------|
| `react-native-safe-area-context` | Safe areas |
| `react-native-screens` | Native stack performance |
| `react-native-config` | `.env` → native + JS |
| `react-native-keychain` | Secure JWT storage |
| `react-native-permissions` | Foreground location permission |
| `@react-native-community/geolocation` | GPS coordinates |
| `@react-navigation/native` + `native-stack` | Navigation |
| `axios` | HTTP |

### Android

- `MainActivity.onCreate(null)` for react-native-screens
- `dotenv.gradle` in `android/app/build.gradle`
- Location: `ACCESS_FINE_LOCATION` + `ACCESS_COARSE_LOCATION` in manifest
- Release signing: debug keystore (assessment only — see README)

### iOS

- CocoaPods autolinking + `setup_permissions(['LocationWhenInUse'])`
- `NSLocationWhenInUseUsageDescription` in Info.plist
- iPhone portrait-locked; iPad multi-orientation

## Folder structure

```
src/
  api/            client, auth, dashboard, appointment, attendance
  config/         env.ts
  constants/      appointmentStatus, subscriptionStatus, events
  context/        AuthContext.tsx
  theme/          theme.ts
  hooks/          useResponsive, useAuth, useApiError
  navigation/     RootNavigator, AuthStack, AppStack, types
  screens/        Login, Dashboard, CheckIn, Appointments
  components/common/   LoadingState, EmptyState, ErrorState, PrimaryButton, StatusBadge
  components/layout/   ScreenContainer, ResponsiveCard
  types/          auth, api, dashboard, appointment, attendance, subscription, plan
  utils/          storage, auth, error, entity, date, status, location
App.tsx
android/  ios/
.env / .env.example
docs/
```
