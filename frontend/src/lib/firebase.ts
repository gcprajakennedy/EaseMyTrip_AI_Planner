import { initializeApp, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getStorage, FirebaseStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyDzTeE5_JurVklB5-Vqinwgdz86o_xcNds',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'easemytrip-ai.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'easemytrip-ai',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'easemytrip-ai.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '605959262261',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:605959262261:web:3d9778ba22ccc8ffe5217c',
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || 'G-M61TK9DGHR'
};

// Check if Firebase is configured
const isFirebaseConfigured = firebaseConfig.apiKey && 
                               firebaseConfig.apiKey !== '' && 
                               firebaseConfig.apiKey !== 'your_firebase_api_key';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let storage: FirebaseStorage | null = null;

try {
  if (isFirebaseConfigured) {
    // Initialize Firebase with real config
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);
    storage = getStorage(app);
    console.log('✅ Firebase initialized successfully');
  } else {
    console.warn('⚠️  Firebase not configured - Using mock authentication');
  }
} catch (error) {
  console.warn('⚠️  Firebase initialization failed - Using mock authentication', error);
}

export { auth, db, storage };
export default app;
