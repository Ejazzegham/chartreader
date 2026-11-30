import { initializeApp, getApps, getApp } from 'firebase/app';
import * as FA from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase console > Project settings > General > Your apps > (add a Web app) > copy these values.
// These are public identifiers, not secrets. Also enable Authentication > Sign-in method > Email/Password.
export const FIREBASE_CONFIG = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY || "AIzaSyCEro2670ChREnBWXzD1bVA0PI9gY7lBJw",
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN || "poireader.firebaseapp.com",
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID || "poireader",
  // MUST be the Web app ID of the NEW project (Firebase console > Project settings > Your apps > Web app). The old one belonged to chart-reader-45c13.
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID || "1:962420803013:web:59784c8034060812f377ac",
};

const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
const rnPersistence = (FA as any).getReactNativePersistence; // only exists in the React Native build of firebase/auth
// On the phone the login is kept in AsyncStorage so it survives app restarts.
// initializeAuth throws if it runs twice (it does after a hot reload), so fall back to the instance that already exists.
const makeAuth = (): FA.Auth => { if (!rnPersistence) return FA.getAuth(app); try { return FA.initializeAuth(app, { persistence: rnPersistence(AsyncStorage) }); } catch { return FA.getAuth(app); } };
export const auth: FA.Auth = makeAuth();
