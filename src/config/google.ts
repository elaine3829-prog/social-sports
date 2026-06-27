// ─────────────────────────────────────────────────────────────────────────────
// Google OAuth Configuration
// ─────────────────────────────────────────────────────────────────────────────
// Setup steps:
//  1. Go to https://console.cloud.google.com → APIs & Services → Credentials
//  2. Create OAuth 2.0 Client IDs for each platform:
//
//     WEB  → Application type: Web application
//            Authorized redirect URIs:
//              http://localhost:8081          ← web dev
//              https://auth.expo.io/@<your-expo-username>/social  ← Expo Go
//
//     iOS  → Application type: iOS
//            Bundle ID: com.anonymous.social  (or whatever is in app.json)
//
//     ANDROID → Application type: Android
//               Package: com.anonymous.social
//               SHA-1: run `expo credentials:manager` to get it
//
//  3. Enable "Google People API" in APIs & Services → Library
//  4. Paste your client IDs below

export const GOOGLE_CONFIG = {
  webClientId: 'YOUR_WEB_CLIENT_ID.apps.googleusercontent.com',
  iosClientId: 'YOUR_IOS_CLIENT_ID.apps.googleusercontent.com',
  androidClientId: 'YOUR_ANDROID_CLIENT_ID.apps.googleusercontent.com',
};

export const GOOGLE_CONFIGURED =
  !GOOGLE_CONFIG.webClientId.startsWith('YOUR_');
