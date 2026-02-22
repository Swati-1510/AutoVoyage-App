import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { FirebaseApp, getApp, getApps, initializeApp } from "firebase/app";
// @ts-ignore
import { Auth, getAuth, getReactNativePersistence, initializeAuth } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyCamjzDRW6JBEFx8LYKjkg2kLuEdacF78Q", // It's generally safe to expose this key
  authDomain: "autovoyageapp.firebaseapp.com",
  projectId: "autovoyageapp",
  storageBucket: "autovoyageapp.appspot.com",
  messagingSenderId: "309635782435",
  appId: "1:309635782435:web:93572ccb841525e68a9e96",
  measurementId: "G-2TTPNMZGFT"
};

// Initialize Firebase App
let app: FirebaseApp;
if (!getApps().length) {
  app = initializeApp(firebaseConfig);
} else {
  app = getApp();
}

// Initialize Auth with persistence, handling HMR gracefully
let auth: Auth;
try {
  // Always try to initialize auth with AsyncStorage first
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
} catch (error) {
  // If initializeAuth throws, it means auth is already initialized (e.g., during Fast Refresh)
  auth = getAuth(app);
}

const db = getFirestore(app);
const storage = getStorage(app);

export { auth, db, storage };

