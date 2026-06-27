# Social Sports

A social networking app for athletes in New York City — find people who share your sport, see them on a live map, and connect.

Built with Expo + React Native. Runs on iOS, Android, and web (Chrome).

## Features

- **Live map** — see all athletes near you on an interactive NYC map, filtered by sport
- **Swipe to connect** — Tinder-style swipe gesture with animated connect/pass stamps
- **Instant matches** — match notification with sound when both athletes swipe right
- **In-app chat** — message your connections without leaving the app
- **Google OAuth** — sign in or register with your Google account
- **Profile verification** — email and phone verification flow
- **Waze-style UI** — map fills the full screen; floating avatar and minimal overlays

## Stack

| Layer | Tech |
|---|---|
| Framework | Expo SDK ~54 / React Native 0.81 |
| Language | TypeScript 5 |
| Map (native) | react-native-maps |
| Map (web) | react-leaflet |
| Auth | expo-auth-session (Google OAuth) |
| Storage | @react-native-async-storage/async-storage |
| Haptics / Audio | expo-haptics + Web Audio API |

## Getting Started

**Prerequisites:** Node via Homebrew, Expo Go on your phone

```bash
cd social
npm install

# Run in Chrome
npx expo start --web

# Run on phone via Expo Go
NODE_PATH=/opt/homebrew/lib/node_modules npx expo start --tunnel
```

> Node must be on your PATH. If commands fail, prefix with `export PATH="/opt/homebrew/bin:$PATH"`.

## Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com) → APIs & Services → Credentials
2. Enable the **Google People API**
3. Create OAuth 2.0 client IDs for Web, iOS, and Android
4. Add your client IDs to `src/config/google.ts`

Authorized redirect URIs to register:
- `http://localhost:8081` (web dev)
- `https://auth.expo.io/@<your-expo-username>/social` (Expo Go)

## Project Structure

```
src/
  config/         Google OAuth client IDs
  constants/      NYC zip code → lat/lng table (~100 zip codes)
  context/        AuthContext (users, auth) · AppContext (swipes, chat, toasts)
  data/           10 mock users seeded on first load
  screens/        AuthScreen · MapScreen · ConnectionsScreen
  components/     ProfileDetailCard · SidePanel · UserMarker · Toast
  types/          Shared TypeScript types
  utils/          AsyncStorage helpers · match chime
```

## Demo Accounts

The app ships with 10 mock athletes. Three of them (`mock-1` Alex Rivera, `mock-3` Sam Chen, `mock-5` Morgan Lee) have pre-swiped right — swipe right on any of them to trigger an instant match.

Register any account with a valid NYC zip code (e.g. `10001`) to appear on the map.
