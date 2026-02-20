import { initializeApp, getApp, getApps, FirebaseApp } from "firebase/app";
import { initializeAuth, getAuth, Auth } from 'firebase/auth';

// 1. We import from 'firebase/auth' directly.
// 2. We add @ts-ignore to suppress the "no exported member" error 
//    because the function exists at runtime for React Native but 
//    TypeScript might be looking at the Web type definitions.
// @ts-ignore
import { getReactNativePersistence } from 'firebase/auth';
import { getFirestore } from "firebase/firestore";
import ReactNativeAsyncStorage from '@react-native-async-storage/async-storage';
import { getStorage } from "firebase/storage";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCamjzDRW6JBEFx8LYKjkg2kLuEdacF78Q", // It's generally safe to expose this key
  authDomain: "autovoyageapp.firebaseapp.com",
  projectId: "autovoyageapp",
  storageBucket: "autovoyageapp.appspot.com",
  messagingSenderId: "309635782435",
  appId: "1:309635782435:web:93572ccb841525e68a9e96",
  measurementId: "G-2TTPNMZGFT"
};

let app: FirebaseApp;
let auth: Auth;

if (!getApps().length) {
  app = initializeApp(firebaseConfig);
  
  // Initialize Auth with persistence
  // The ignore ensures we can use the function even if TS complains
  // @ts-ignore 
  auth = initializeAuth(app, {
    persistence: getReactNativePersistence(ReactNativeAsyncStorage)
  });
} else {
  app = getApp();
  auth = getAuth(app);
}

export { auth };
export const db = getFirestore(app);
export const storage = getStorage(app); 
