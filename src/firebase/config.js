import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth } from 'firebase/auth'
import { connectFirestoreEmulator, getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

/**
 * Firebase bootstrap — PHASE 2.
 *
 * Configuration comes from Vite environment variables (.env.local, see
 * .env.example). The web API key is a public identifier by design — real
 * security is enforced by Firestore/Storage rules plus Authentication
 * (configured in later passes), never by hiding this key.
 */

const REQUIRED_KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
]

for (const key of REQUIRED_KEYS) {
  if (!import.meta.env[key]) {
    throw new Error(
      `[firebase] Missing ${key}. Create .env.local with the Firebase web config (see README).`,
    )
  }
}

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  ...(import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
    ? { measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID }
    : {}),
}

const app = initializeApp(firebaseConfig)

/** Firestore instance — all collections live here. */
export const db = getFirestore(app)

/** Firebase Authentication (Email/Password admin + staff accounts). */
export const auth = getAuth(app)

/**
 * Local-only emulator wiring for UAT/QA (env-gated, inert in production):
 * when VITE_FIREBASE_EMULATOR=true (see .env.emulator.local, gitignored),
 * Auth + Firestore point at the local Firebase Emulator Suite so browser
 * testing never touches production data. Production builds never set this.
 */
if (import.meta.env.VITE_FIREBASE_EMULATOR === 'true') {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8080)
}

/** Cloud Storage — image files only; Firestore stores metadata + URLs. */
export const storage = getStorage(app)

export default app
