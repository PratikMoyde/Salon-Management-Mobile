# Assumptions

Assumptions and deliberate choices not fully specified by the assessment prompt. Update when the real backend/frontend contradict these.

## Project identity

- Workspace already contained a RN 0.87 TypeScript app named **SalonMobile** (`com.salonmobile`). Task 1 continued in this project rather than re-initing `SalonCrmMobile` as a nested folder.
- Package manager in use: **Yarn 4** with `nodeLinker: node-modules` (not npm-only), matching the existing lockfile.

## Environment / tooling

- `npx react-native doctor` reported missing Adb devices before the emulator was started, and initially missing Android SDK Platform/Build-Tools **37** (RN 0.87 defaults). First `yarn android` installed Build-Tools 37 / Platform 37 via Gradle. Documented as a prerequisite in README.
- Default `.env` `API_URL` uses `http://localhost:4000` for iOS simulator. Android emulator uses `http://10.0.2.2:4000`.

## Task 1 product choices

- Auth gate was a **hardcoded placeholder boolean** in Task 1; **Task 2 replaced it** with real `AuthContext` + Keychain session.

## Backend / API URL (verified Task 2)

- Master prompt assumed `http://<host>:5000/api/v1`. The real `SalonBackend` runs on **port 4000** with routes at `/auth/login` (and alias `/api/auth/login`). macOS port 5000 is often AirPlay, not the API.
- Mobile `API_URL` matches the web frontend: `http://localhost:4000` (no `/api/v1` suffix).
- Error messages copied from `Salon/src/utils/error.utils.ts` (web frontend source of truth).

## Task 3 product choices

- **`DashboardData` types** mirror web `Salon/src/types/dashboard.types.ts` exactly (tenant + admin union).
- **`AppointmentStatus`** values and labels match web: `PENDING | CONFIRMED | CANCELLED | COMPLETED` with the same badge tone mapping as web `StatusChip`.
- **`/appointments` today filter:** server-side `?date=YYYY-MM-DD` using **UTC calendar date** (`todayUtcDateString()` → `toISOString().slice(0, 10)`). Backend `parseAppointmentDate` and dashboard counts both use UTC midnight — no client-side date filtering needed.
- **Geolocation library:** `@react-native-community/geolocation` (paired with `react-native-permissions`). Chosen for RN community maintenance and simple `getCurrentPosition` API; no background/always-on location required.
- **Dashboard refresh after check-in:** `notifyDashboardRefresh()` event + `useFocusEffect` refetch on Dashboard — not a global store. Documented in `API_INTEGRATION.md`.
- Seed demo appointments are dated `2030-08-15`, so **today’s list is often empty** on a fresh seed; dashboard `todayAppointmentCount` may be `0` while historical seed rows exist.

## Task 4 — Responsive / orientation choices

- **iPhone orientation locked to portrait** in `Info.plist` (`UISupportedInterfaceOrientations` = portrait only). Rationale: staff check-in and appointment glances are one-handed, portrait workflows; avoids login keyboard reflow bugs in landscape on phones.
- **iPad supports all orientations** (`UISupportedInterfaceOrientations~ipad`). Tablet breakpoint (`≥768dp`) + `contentMaxWidth: 720` keeps layouts centered in landscape.
- **Android rotation allowed** (no manifest lock; `MainActivity` `configChanges` includes orientation). Layouts reflow via flex + `useWindowDimensions`.
- **Login vertical alignment:** top-aligned when `width ≤ 360` *or* `height < 700` (iPhone SE class); vertically centered on taller standard phones. Prevents the Sign in button from sitting under the keyboard on the smallest tested height.
- **Dashboard attendance:** short badge label + separate timestamp line — avoids truncating “Checked in at …” inside a chip on narrow screens.
- **Small Android (~360dp) testing:** use `adb shell wm size 360x780` on the Pixel 8 Pro AVD when a dedicated 360dp AVD is unavailable.

## Task 5 — Final testing, native build, documentation

- **Super Admin on mobile:** cross-salon dashboard works; `/appointments` and check-in return backend **403** — mobile shows permission error with retry, no crash.
- **Branding:** display name “Salon CRM”; custom launcher icons; splash updated (no “Powered by React Native”).
- **Android release:** `assembleRelease` uses debug keystore for assessment; document if CMake lock requires retry.
- **iOS release:** simulator Release `xcodebuild` verified; no device distribution cert.
- **No offline queue** — documented as out of scope.

## Offline / polish

- No offline queue, push, biometrics, or animations beyond Navigation defaults — out of scope per master prompt.
