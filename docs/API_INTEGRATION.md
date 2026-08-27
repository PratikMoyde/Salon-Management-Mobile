# API integration

Base URL from `react-native-config` (`API_URL`). Verified against `SalonBackend/docs/API_REFERENCE.md`.

**Important:** The live backend listens on **port 4000** (not 5000 — macOS AirPlay uses 5000). Paths are `/auth/login` at the root or `/api/auth/login` via alias; mobile uses base `http://localhost:4000` (same as the web frontend), **not** `/api/v1`.

**Success:** `{ success: true, message: string, data: T }`  
**Error:** `{ success: false, error: "CODE", message: string }`

---

## Task 2 — Auth endpoints

### POST `/auth/login`

| | |
|---|---|
| Auth | None |
| Request | `{ "email": string, "password": string }` |
| Success `data` | `{ "token": string, "user": AuthUser }` |

**AuthUser fields:** `id`, `name`, `email`, `role`, `salonId` (string or null)

Implemented in `src/api/auth.api.ts`.

### GET `/auth/me`

| | |
|---|---|
| Auth | `Authorization: Bearer <token>` |
| Success `data` | AuthUser (flat, not nested under `user`) |

Used for session restore on app launch. Invalid/expired token → 401 → interceptor clears session.

---

## Task 3 — Dashboard, appointments, check-in

Types mirror the web frontend (`Salon/src/types/*`).

### GET `/dashboard`

| | |
|---|---|
| Auth | Yes |
| Success `data` | `DashboardData` (see `src/types/dashboard.types.ts`) |

**Tenant (`SALON_OWNER` / `RECEPTIONIST`):**

```json
{
  "role": "SALON_OWNER",
  "scope": "salon",
  "salonId": "...",
  "todayAppointmentCount": 0,
  "subscription": {
    "status": "ACTIVE",
    "subscriptionStartDate": "...",
    "subscriptionEndDate": "...",
    "currentPlan": { "id": "...", "name": "Starter", "price": 999, ... }
  },
  "attendance": {
    "status": "CHECKED_IN | NOT_YET",
    "checkedIn": true,
    "checkInAt": "...",
    "distance": 0,
    "staffId": null
  }
}
```

**Super Admin:** `scope: "cross-salon"`, `salons[]`, `attendance.status: "NOT_APPLICABLE"`.

Implemented in `src/api/dashboard.api.ts`. Consumed by `DashboardScreen` with pull-to-refresh.

### GET `/appointments`

| | |
|---|---|
| Auth | Yes |
| Query | `date?` (`YYYY-MM-DD`), `status?` (`PENDING` \| `CONFIRMED` \| `CANCELLED` \| `COMPLETED`) |
| Success `data` | `Appointment[]` |

Mobile requests **today’s UTC date** via `?date=YYYY-MM-DD` (server-side filter — same as web `listAppointmentsApi`). See `ASSUMPTIONS.md`.

**Appointment fields:** `id`, `client`, `service`, `staff` (populated refs with `name`), `date`, `startTime`, `endTime`, `status`, `notes`.

Implemented in `src/api/appointment.api.ts`. Consumed by `AppointmentsScreen` (`FlatList`, read-only).

### POST `/attendance/check-in`

| | |
|---|---|
| Auth | Yes |
| Request | `{ "latitude": number, "longitude": number }` |
| Success `data` | `CheckInResult` — `status: "CHECKED_IN"`, `distance`, `allowedRadius`, `timestamp`, `alreadyCheckedIn` |
| Error | `403` + `OUT_OF_RANGE` — not persisted; message matches web copy |

Implemented in `src/api/attendance.api.ts`. Consumed by `CheckInScreen` after foreground location capture.

### GET `/attendance/today`

| | |
|---|---|
| Auth | Yes |
| Success `data` | `{ checkedIn, status, attendance }` |

Available in `src/api/attendance.api.ts` (dashboard uses `GET /dashboard` attendance block instead).

---

## Dashboard refresh after check-in

On successful check-in, `CheckInScreen` calls `notifyDashboardRefresh()`. `DashboardScreen` refetches via:

1. `useFocusEffect` when the screen gains focus (returning from Check-In)
2. `subscribeDashboardRefresh` event listener (immediate update if Dashboard is mounted)

---

## Axios client

```ts
apiClient = axios.create({
  baseURL: env.API_URL,  // e.g. http://localhost:4000
  timeout: 15000,
});
```

**Request interceptor:** reads token from Keychain, sets `Authorization: Bearer …`.

**Response interceptor:** on 401 (non-login), clears Keychain and notifies `AuthContext`.

---

## Error mapping

Mobile `src/utils/error.util.ts` mirrors web `Salon/src/utils/error.utils.ts` — same user-facing copy for:

`SUBSCRIPTION_EXPIRED`, `PLAN_LIMIT_REACHED`, `STAFF_CONFLICT`, `OUT_OF_RANGE`, `VALIDATION_ERROR`, 401/403/404/409/500, network/timeout.

Check-in UI treats `OUT_OF_RANGE` as a distinct, non-crash outcome (warning state, not generic error).

---

## Discrepancies vs master prompt

| Master prompt assumption | Real backend |
|--------------------------|--------------|
| `API_URL=…:5000/api/v1` | Port **4000**, no `/api/v1` prefix |
| — | Routes also available under `/api/*` alias if base URL ends with `/api` |

Mobile `.env` updated to match the web frontend (`http://localhost:4000`).

---

## Verified against live backend (Task 3–5)

- `GET /dashboard` — owner/receptionist tenant scope; super-admin cross-salon
- Tenant isolation: all `/appointments` rows for salon users share one `salonId`
- `SUPER_ADMIN`: `/appointments` and `/attendance/check-in` → **403 FORBIDDEN** (expected RBAC)
- `GET /appointments?date=<today UTC>` — empty on seed; `?date=2030-08-15` → populated rows
- Check-in inside/outside salon coords → success vs `403 OUT_OF_RANGE`
- Invalid token → `401 UNAUTHORIZED` → app logout (interceptor + session restore)
- Network unreachable → Axios no-response → retry message via `getErrorMessage`

**No client-side geo-fencing** — mobile only POSTs `{ latitude, longitude }`.
