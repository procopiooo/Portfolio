import { initializeApp, getApps, getApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAHwOWQhrP7yyHUxJIs1iFA8T4u2oy-ATE",
  authDomain: "portifolio-968ff.firebaseapp.com",
  projectId: "portifolio-968ff",
  storageBucket: "portifolio-968ff.firebasestorage.app",
  messagingSenderId: "43599442077",
  appId: "1:43599442077:web:a06c27c20530d096766474"
};

// Inicializa o Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// Inicializa o Firestore
export const db = getFirestore(app);

// Inicializa Storage
export const storage = getStorage(app);

// Inicializa Auth
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
