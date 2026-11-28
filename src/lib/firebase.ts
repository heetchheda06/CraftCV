import { initializeApp } from 'firebase/app';
import { getAnalytics, isSupported } from 'firebase/analytics';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';

const firebaseConfig = {
  apiKey: 'AIzaSyBw5Hwa7d_m942D9ZcZhybj2FaqdT1nfeo',
  authDomain: 'foliocv-6aabf.firebaseapp.com',
  projectId: 'foliocv-6aabf',
  storageBucket: 'foliocv-6aabf.firebasestorage.app',
  messagingSenderId: '896628363752',
  appId: '1:896628363752:web:bc50abc8a87856c180945d',
  measurementId: 'G-YBPRF26BJ6',
};

export const firebaseApp = initializeApp(firebaseConfig);
export const firebaseAuth = getAuth(firebaseApp);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

if (typeof window !== 'undefined') {
  isSupported()
    .then((supported) => {
      if (supported) {
        getAnalytics(firebaseApp);
      }
    })
    .catch(() => {});
}
