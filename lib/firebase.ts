/**
 * Firebase initialization.
 *
 * BEFORE THIS APP WILL WORK, YOU MUST:
 *   1. Create a free Firebase project at https://console.firebase.google.com
 *   2. In that project, enable:
 *        - Firestore Database (Build > Firestore Database > Create database)
 *        - Authentication > Sign-in method > Anonymous
 *   3. In Project settings > General > Your apps, add a Web app and copy
 *      the resulting config values.
 *   4. Copy `.env.example` to a new file named `.env` in the project root
 *      and paste your own config values into it (do NOT commit `.env`).
 *   5. Restart the Expo dev server (`npx expo start -c`) so the
 *      EXPO_PUBLIC_* environment variables are picked up.
 *
 * This file intentionally does not contain any real Firebase keys — it
 * only reads them from environment variables at build time. See
 * .env.example for the list of variables you need to set.
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import { type FirebaseApp, getApps, initializeApp } from 'firebase/app';
import { type Auth, getAuth, initializeAuth } from 'firebase/auth';
// `getReactNativePersistence` is exported by the underlying @firebase/auth
// package's "react-native" build (and resolves correctly at runtime via
// Metro), but the firebase package's published .d.ts for the "firebase/auth"
// subpath doesn't surface it — a known firebase-js-sdk typings gap, not a
// mistake here. See https://github.com/firebase/firebase-js-sdk/issues/8047
// @ts-expect-error - see comment above
import { getReactNativePersistence } from 'firebase/auth';
import { type Firestore, getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

const app: FirebaseApp = getApps().length
  ? getApps()[0]
  : initializeApp(firebaseConfig);

// initializeAuth must only be called once per app; guard against Fast
// Refresh re-running this module during development.
let auth: Auth;
try {
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(AsyncStorage),
  });
} catch {
  // Already initialized (e.g. Fast Refresh) — fall back to getAuth.
  auth = getAuth(app);
}

const db: Firestore = getFirestore(app);

export { app, auth, db };
