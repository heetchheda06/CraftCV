import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from 'firebase/auth';
import { initializeFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyBw5Hwa7d_m942D9ZcZhybj2FaqdT1nfeo',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'foliocv-6aabf.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'foliocv-6aabf',
  storageBucket:
    import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'foliocv-6aabf.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '896628363752',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:896628363752:web:bc50abc8a87856c180945d',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-YBPRF26BJ6',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const firebaseDb = initializeFirestore(firebaseApp, {
  ignoreUndefinedProperties: true,
});
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (typeof window !== 'undefined') {
  setPersistence(firebaseAuth, browserLocalPersistence).catch(() => {});
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(firebaseApp);
      }
    })
    .catch(() => {});
}
