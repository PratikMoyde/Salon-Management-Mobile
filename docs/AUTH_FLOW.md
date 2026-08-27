# Auth flow

## Overview

JWT-based authentication matching the web frontend (`Salon` repo): `POST /auth/login` → token + `AuthUser`, session restore via `GET /auth/me`, logout clears Keychain.

## Token storage

| Platform | Mechanism | Key |
|----------|-----------|-----|
| iOS | Keychain via `react-native-keychain` | service `salon_crm_auth_token` |
| Android | Keystore via `react-native-keychain` | service `salon_crm_auth_token` |

- **Never** store the token in AsyncStorage.
- **Never** log the token or persist the password.
- Password exists only in Login screen component state during submit.

## Session restore (app launch)

1. `AuthProvider` sets `isLoading: true` on mount.
2. Reads token from Keychain (`getStoredToken`).
3. If no token → `isLoading: false`, show `AuthStack`.
4. If token exists → sets in-memory token, calls `GET /auth/me`.
5. On success → `user` + `token` set, `AppStack` shown.
6. On failure (expired/invalid token) → Keychain cleared, `AuthStack` shown.
7. While step 2–6 runs, `RootNavigator` shows a full-screen `LoadingState` (no flash of Login or Dashboard).

## Login

- `LoginScreen` validates email (required, format) and password (required).
- `login()` → `POST /auth/login` → `setStoredToken` → updates context.
- Errors use `getErrorMessage(error, { isLoginAttempt: true })` — same copy as web for invalid credentials / network failures.
- Keyboard: `KeyboardAvoidingView` with `padding` (iOS) / `height` (Android).

## Logout

- Dashboard header **Sign out** button → `logout()`.
- Clears Keychain, resets `user` and `token`, returns to Login.

## 401 handling

Axios response interceptor (`src/api/client.ts`):

- On `401` from any request **except** `POST /auth/login`:
  - `clearStoredToken()`
  - `notifySessionExpired()` → `AuthContext` runs `logout()`
- Login `401` is **not** intercepted — rejected to the Login form with invalid-credentials messaging (no redirect loop).

## AuthContext API

Matches web `AuthContextValue`:

```ts
{
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;  // Boolean(user && token)
  isLoading: boolean;
  login(credentials: LoginRequest): Promise<AuthUser>;
  logout(): Promise<void>;
}
```

## AuthUser shape

```ts
{
  id: string;
  name: string;
  email: string;
  role: 'SUPER_ADMIN' | 'SALON_OWNER' | 'RECEPTIONIST';
  salonId: string | null;
}
```

Validated by `parseAuthUser()` — same rules as web `auth.utils.ts`.
