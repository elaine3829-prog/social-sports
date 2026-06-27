# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Stack

- **Expo SDK ~54** / React Native 0.81 / React 19 / TypeScript 5
- **expo-auth-session** + **expo-web-browser** for Google OAuth
- **react-native-maps** for the native map (no API key needed in Expo Go)
- **react-leaflet** for the web map (`MapScreen.web.tsx` — Metro auto-selects `.web.tsx`)
- **@react-native-async-storage/async-storage** for persistence
- **expo-image-picker** — use `ImagePicker.MediaTypeOptions.Images` (SDK 54 API, not the `['images']` array form from SDK 56+)
- **expo-haptics** for haptic feedback on match (mobile only)
- NYC zip → lat/lng table in `src/constants/nycZipCodes.ts` (no geocoding API needed)

> Always refer to versioned Expo docs: https://docs.expo.dev/versions/v54.0.0/

## Dev commands

```bash
export PATH="/opt/homebrew/bin:$PATH"   # required — Node is via Homebrew

npx expo start --web                    # web dev in Chrome (fastest)
NODE_PATH=/opt/homebrew/lib/node_modules npx expo start --tunnel  # Expo Go on phone

npx tsc --noEmit                        # type check

npx expo install <pkg>                  # installs SDK-compatible version
NPM_CONFIG_LEGACY_PEER_DEPS=true npx expo install --fix  # fix all versions after SDK bump
```

## Architecture

### Entry point — `App.tsx`

Wraps everything in `AuthProvider` → `AppProvider`. `RootNavigator` shows a loading splash, then `AuthScreen` (unauthenticated) or `MainApp` (authenticated). No React Navigation — tab switching and modal overlays are managed with plain `useState`.

**`MainApp` layout:**
```
SafeAreaView
  View (flex:1, position:relative)   ← content area
    MapScreen | ConnectionsScreen     ← active tab
    FloatingAvatar                    ← absolutely positioned, top-right, opens SidePanel
  BottomTabBar                        ← Map | Connections
  ProfileDetailCard (modal overlay)
  SidePanel (modal overlay)
  Toast (modal overlay)
```

### Context — two providers

**`AuthContext`** (`src/context/AuthContext.tsx`):  
Owns `currentUser`, `allUsers`, `loading`. Merges mock users (from `src/data/mockUsers.ts`) with AsyncStorage users on load. Methods: `login`, `loginWithGoogle`, `register`, `logout`, `updateProfile`, `verifyEmail`, `verifyPhone`.

**`AppContext`** (`src/context/AppContext.tsx`):  
Owns `mySwipes`, `conversations`, `selectedUser` (drives `ProfileDetailCard`), `toast`. Key method: `swipeRight(user)` — checks `user.preSwipedRight` for instant match, plays chime, triggers match toast. Toast auto-clears after 4 s.

### Screens

- **`AuthScreen`** — login + register tabs + Google OAuth flow. `Google.useAuthRequest` hook lives at the `AuthScreen` level; `promptAsync` is passed down to `LoginForm`/`RegisterForm` as a prop. New Google users see `CompleteGoogleProfileForm` (pre-filled name/photo, collects phone/gender/age/zip/activities).
- **`MapScreen`** / **`MapScreen.web.tsx`** — native uses `react-native-maps`; web uses `react-leaflet` with Leaflet CSS injected via `useEffect` from unpkg CDN.
- **`ConnectionsScreen`** — Confirmed / Requested tabs. Inline `ChatView` replaces the list when a conversation is selected (no separate chat screen).

### Key components

- **`ProfileDetailCard`** — bottom-sheet modal (85% screen height). `PanResponder` drives swipe gesture; `translateX` interpolates to rotate + show connect/pass stamps. Requires `emailVerified && phoneVerified` before allowing a right swipe.
- **`SidePanel`** — slides in from the right. Photo picker, editable profile fields, verification flow (Alert-based demo), logout.
- **`UserMarker`** — `Animated.spring` pop on press; `tracksViewChanges` toggled only during animation for performance.
- **`Toast`** — absolute position, spring-in from top. Match toasts show the matched user's photo.

### Data flow patterns

**New user (email):** `AuthScreen` → `register()` → AsyncStorage + state → `MainApp` renders.

**New user (Google):** `AuthScreen` → `promptAsync()` → Google OAuth → fetch `userinfo/v2/me` → `loginWithGoogle()` checks existing by email/googleId → if new, renders `CompleteGoogleProfileForm` → `register()` with `authProvider: 'google'` (email auto-verified, password set to non-guessable sentinel).

**Match flow:** `swipeRight(user)` in `AppContext` → checks `user.preSwipedRight` → if match: `playMatchChime()` (Web Audio API on web / `Vibration` on mobile) + match toast + stores swipe.

**Mock users:** `src/data/mockUsers.ts` has 10 users. `mock-1`, `mock-3`, `mock-5` have `preSwipedRight: true` — swiping right on them always triggers an instant match.

### AsyncStorage keys

| Key | Contents |
|-----|----------|
| `@social:users` | All non-mock users (array) |
| `@social:currentUserId` | Currently logged-in user ID |
| `@social:swipes:${uid}` | Swipe decisions for user `uid` |
| `@social:msgs:${uid}` | Messages for user `uid` |

### Google OAuth setup

Client IDs go in `src/config/google.ts`. `GOOGLE_CONFIGURED` is `false` until real IDs are added — the button shows an info toast instead of attempting OAuth. Required redirect URIs for Google Cloud Console:
- Web dev: `http://localhost:8081`
- Expo Go: `https://auth.expo.io/@<expo-username>/social`

### SDK version compatibility

If you see "Project is incompatible with this version of Expo Go":
1. `npm install expo@~<N>.0.0 --legacy-peer-deps`
2. `NPM_CONFIG_LEGACY_PEER_DEPS=true npx expo install --fix`
3. `npx tsc --noEmit` — fix any API breakage (`expo-image-picker` mediaTypes is the usual culprit)
