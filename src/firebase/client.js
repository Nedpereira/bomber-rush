import { initializeApp, getApps } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { isFirebaseConfigured } from "./env.js";

function getConfig() {
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
}

export { isFirebaseConfigured } from "./env.js";

let _db = null;

export function getFirestoreDb() {
  if (!isFirebaseConfigured()) return null;
  if (_db) return _db;
  const app = getApps().length ? getApps()[0] : initializeApp(getConfig());
  _db = getFirestore(app);
  return _db;
}
