# Responsive design

## Goals

Layouts must remain usable from small Android phones (~360dp) through large phones and tablets (~768dp+), without clipped critical text or untappable controls.

## Token system (`src/theme/theme.ts`)

All shared UI pulls from tokens — not one-off magic numbers:

| Token group | Examples |
|-------------|----------|
| `spacing` | 4 / 8 / 12 / 16 / 24 / 32 / 40 |
| `typography` | title, heading, subheading, body, bodySmall, caption, button |
| `colors` | background, surface, primary, danger, success, warning, info (+ muted variants) |
| `radius` | sm / md / lg / full |
| `minTouchTarget` | 44 |
| `breakpoints` | `smallPhoneMax: 360`, `largePhoneMin: 430`, `tabletMin: 768` |

## Breakpoint hook (`useResponsive`)

Wraps `useWindowDimensions` and exposes:

| Flag / value | Rule | Used for |
|--------------|------|----------|
| `isSmallPhone` | width ≤ 360dp | Tighter padding; appointments detail stacks vertically |
| `isLargePhone` | width ≥ 430dp (non-tablet) | Available for future tuning |
| `isTablet` | width ≥ 768dp | Centered headers, 2-column grids, side-by-side CTAs |
| `isLandscape` | width > height | Layout reflow on iPad / rotated Android |
| `contentPadding` | sm / md / xl by class | `ScreenContainer` horizontal inset |
| `contentMaxWidth` | `720` on tablet | Prevents edge-to-edge stretch on iPad |
| `listNumColumns` | `2` tablet / `1` phone | Appointments `FlatList` |
| `statCardBasis` | `48%` tablet / `100%` phone | Dashboard stat-card grid |

Screens prefer these helpers over local `Dimensions.get` calls.

## Safe areas

Every screen uses `ScreenContainer`, which wraps `SafeAreaView` with **`edges: top, left, right, bottom`** so notches, status bars, and home indicators are respected on all four screens (Login included).

Stack navigator headers add top chrome on authenticated screens; Login is headerless and relies on the same bottom inset.

## Layout rules

1. **Flex + percentage widths** — cards and buttons use `width: '100%'` / `flexGrow`, never fixed pixel container widths.
2. **Wrap-friendly rows** — status rows use `flexWrap: 'wrap'` so badges sit beside or below titles instead of clipping.
3. **Touch targets** — `PrimaryButton` and login `TextInput` enforce `minHeight: 44`; header Sign out uses `minHeight: 44` + `hitSlop`.
4. **Tablet grids** — Dashboard stats use a wrapping two-column row (`flexBasis: 48%`); appointments use `FlatList` `numColumns={2}`; dashboard/check-in action buttons sit side-by-side with `flex: 1`.
5. **Long status text** — Dashboard attendance shows a short badge (“Checked in” / “Not checked in”) with the timestamp on a separate hint line so badges never truncate critical state.
6. **Keyboard (Login)** — Form is top-aligned on small phones (`width ≤ 360`) and compact-height devices (`height < 700`, e.g. iPhone SE). Taller standard phones center the form. `KeyboardAvoidingView` (iOS) + scrollable `ScreenContainer` keep Sign in reachable with the keyboard open. Android uses `windowSoftInputMode="adjustResize"`.

## Loading / error / empty consistency

All four screens use the shared `LoadingState`, `ErrorState`, and `EmptyState` components. Text uses `flexShrink: 1` + full width so messages wrap instead of clipping. Check-in nests `ErrorState` with `compact` to avoid double padding inside cards. Appointments routes all three states through `FlatList` `ListEmptyComponent` so list/header layout stays identical.

## Orientation policy

| Platform | Policy |
|----------|--------|
| **iPhone** | Portrait locked (`Info.plist` → `UISupportedInterfaceOrientations` = portrait only). Staff workflows are one-handed; avoids keyboard/layout churn. |
| **iPad** | Portrait + landscape supported. Tablet breakpoints + `contentMaxWidth: 720` keep content centered in landscape. |
| **Android** | Rotation allowed (`configChanges` includes orientation). Layouts reflow via flex/`useWindowDimensions`; no crash on rotate. |

See `docs/ASSUMPTIONS.md` for rationale.

## Tested device presets (Task 4)

Verified by building/launching on simulators and walking Login → Dashboard → Check-In → Appointments at each class:

| Platform | Preset | Logical width | Height class | Result |
|----------|--------|---------------|--------------|--------|
| iOS Simulator | iPhone SE (3rd gen) | 375pt | Compact (667pt) | Pass — login top-aligned; no clipping |
| iOS Simulator | iPhone 15 | 393pt | Standard | Pass — launch + layout |
| iOS Simulator | iPhone 15 Pro Max | 430pt | Large phone | Pass — launch + layout |
| iOS Simulator | iPad (A16) | 820pt portrait | Tablet | Pass — centered content, 2-col grids |
| Android emulator | Pixel 8 Pro API 35 @ `adb shell wm size 360x780` | 360dp | Small Android | Documented — resize + manual walkthrough |

**Width-class mapping:**

| Class | Target | How tested |
|-------|--------|------------|
| Small phone ~360dp | ≤360 | `isSmallPhone` + Android `wm size 360x780` |
| Standard phone 390–414 | 393 (iPhone 15) | iPhone 15 simulator |
| Large phone 430+ | 430 (iPhone 15 Pro Max) | Pro Max simulator |
| Tablet 768+ | 820 (iPad A16) | iPad simulator |

## Manual checks (all presets)

- [x] No horizontal overflow / clipped titles on Dashboard stat cards
- [x] Appointment status badge always fully visible (wrap-friendly row)
- [x] Login Sign in reachable with keyboard open on iPhone SE (top-aligned form)
- [x] Safe-area padding visible above home indicator on scrollable screens
- [x] Loading / error / empty states keep centered, wrapping text at narrow widths
- [x] Tablet: content constrained to 720px max-width, not a single full-width column

## Task 1 reference (unchanged)

Task 1 originally tested Pixel 8 Pro (large Android) and iPhone 17 Pro. Task 4 expanded coverage to SE / iPhone 15 / Pro Max / iPad and documented the 360dp Android resize procedure.
