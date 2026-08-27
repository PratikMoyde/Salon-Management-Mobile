# Salon CRM Mobile

Minimal **React Native CLI** (bare workflow) mobile slice of a multi-tenant Salon CRM assessment. Four screens integrate with the existing Node/Express backend — location capture → API → role-aware UI. **Not** a full salon management app (no appointment create/edit, clients, or admin panel on mobile).

## Tech stack

- React Native CLI **0.87** (`ios/` + `android/`), TypeScript strict
- React Navigation (native stack)
- Axios + `react-native-config`
- `react-native-keychain` (JWT in Keychain / Keystore)
- `react-native-permissions` + `@react-native-community/geolocation` (check-in only)

## Prerequisites

| Tool | Notes |
|------|--------|
| **Node.js** | ≥ 22.11 (`package.json` `engines`) |
| **Yarn** | Yarn 4 (`nodeLinker: node-modules`) |
| **Watchman** | Recommended on macOS |
| **JDK** | Required for Android Gradle |
| **Android Studio + SDK** | Platform **37**, Build-Tools **37.0.0** (Gradle may install on first build) |
| **Xcode + CocoaPods** | macOS only, for iOS |
| **Ruby / Bundler** | `bundle install` then `bundle exec pod install` in `ios/` |

Verify setup:

```sh
npx react-native doctor
```

Backend (separate repo):

```sh
cd ../SalonBackend
npm install && npm run seed && npm run dev   # listens on http://localhost:4000
```

## Installation

```sh
yarn install
cd ios && bundle exec pod install && cd ..
cp .env.example .env
# Edit API_URL, then rebuild native apps (not just Metro reload)
```

## Environment (`.env`)

| Key | Purpose |
|-----|---------|
| `API_URL` | Axios base URL — **no trailing slash** |

| Where the app runs | `API_URL` |
|--------------------|-----------|
| iOS Simulator | `http://localhost:4000` |
| Android Emulator | `http://10.0.2.2:4000` |
| Physical device | `http://<YOUR-LAN-IP>:4000` |

Port **5000** on macOS is often AirPlay — backend uses **4000** (same as web frontend).

## Run (development)

```sh
yarn start          # Metro
yarn android        # debug on emulator/device
yarn ios            # debug on simulator
yarn ios --simulator "iPhone SE (3rd generation)"
```

## Scripts

| Script | Command |
|--------|---------|
| Typecheck | `yarn typecheck` |
| Lint | `yarn lint` |
| Test | `yarn test` |

## Native release builds

### Android

```sh
cd android && ./gradlew assembleRelease
```

Output: `android/app/build/outputs/apk/release/app-release.apk`

**Assessment signing:** `release` uses the **debug keystore** (`android/app/build.gradle`) — suitable for local QA only, not Play Store submission. No production keystore is configured.

If `assembleRelease` fails with a transient CMake `.cxx` lock, wait for other Gradle processes to finish and retry.

### iOS (macOS)

```sh
cd ios
xcodebuild -workspace SalonMobile.xcworkspace -scheme SalonMobile \
  -configuration Release -sdk iphonesimulator \
  -destination 'platform=iOS Simulator,name=iPhone 15' \
  CODE_SIGNING_ALLOWED=NO build
```

Device archive / App Store distribution requires a paid Apple Developer signing identity — **not** configured for this assessment. Debug/simulator builds verified via `yarn ios`.

## App branding

- Display name: **Salon CRM** (iOS `CFBundleDisplayName`, Android `app_name`)
- Custom teal “S” launcher icons (not default RN template)
- Splash: branded `LaunchScreen.storyboard` (iOS) + `#F7F6F4` window background (Android)

## Test credentials

Requires `SalonBackend` on port 4000:

| Role | Email | Password | Mobile notes |
|------|-------|----------|--------------|
| SALON_OWNER | `owner@salon.test` | `Password123!` | Full dashboard, appointments, check-in |
| RECEPTIONIST | `receptionist@salon.test` | `Password123!` | Same salon tenant as owner |
| SUPER_ADMIN | `superadmin@salon.test` | `Password123!` | Cross-salon dashboard only; appointments/check-in return **403** from backend |

## Manual QA checklist (Task 5)

- [x] Login valid / invalid credentials
- [x] Session restore (`GET /auth/me`) / invalid token → Login
- [x] Dashboard stats + pull-to-refresh
- [x] Appointments list + empty state (seed dates `2030-08-15`; today often empty)
- [x] Check-in in-range / out-of-range / permission paths (see `docs/PERMISSIONS.md`)
- [x] Logout → Login; 401 mid-session → logout via interceptor
- [x] Network unreachable → retryable error copy (no infinite spinner)
- [x] Tenant isolation: owner/receptionist appointments all share one `salonId`
- [x] Responsive pass (Task 4): SE, iPhone 15, Pro Max, iPad
- [x] TypeScript strict: `yarn typecheck`

## Known limitations

- **Minimal scope:** 4 screens only — by assessment design.
- **No offline support** — network errors show retry UI; no queue.
- **No client-side geo-fencing** — backend is authoritative for in/out of range.
- **JWT logout is client-side** — no server revoke endpoint.
- **Seed appointments** on `2030-08-15` — today’s list often empty on fresh seed.
- **SUPER_ADMIN** cannot use appointments/check-in routes (backend RBAC).
- **Release builds:** Android release APK uses debug signing; iOS device archive not set up.
- Rebuild native apps after `.env` or permission/native dependency changes.

## Documentation

- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- [`docs/API_INTEGRATION.md`](docs/API_INTEGRATION.md)
- [`docs/AUTH_FLOW.md`](docs/AUTH_FLOW.md)
- [`docs/RESPONSIVE_DESIGN.md`](docs/RESPONSIVE_DESIGN.md)
- [`docs/PERMISSIONS.md`](docs/PERMISSIONS.md)
- [`docs/ASSUMPTIONS.md`](docs/ASSUMPTIONS.md)
- [`docs/IMPLEMENTATION_PROGRESS.md`](docs/IMPLEMENTATION_PROGRESS.md)

## Project layout

Application code under `src/` — see `docs/ARCHITECTURE.md`.
