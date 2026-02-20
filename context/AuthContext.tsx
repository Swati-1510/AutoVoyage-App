import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback } from 'react';
import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import { 
  GoogleAuthProvider, 
  onAuthStateChanged, 
  signInWithCredential, 
  signInWithEmailAndPassword, 
  signOut, 
  createUserWithEmailAndPassword,
  User
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../firebase/config';
import { getFavoriteDestinationIds } from '../services/firebaseService';

WebBrowser.maybeCompleteAuthSession();

// Define the FULL shape of the User Profile stored in Firestore
export interface UserProfile {
  isOnboarded?: boolean;
  email?: string;
  fullName?: string; // From initial signup
  // Nested object from Smart Profile
  profile?: {
    legalName?: string;
    passportId?: string;
    dob?: string;
    gender?: string;
    homeAirport?: string;
    fullName?: string;
  };
  // Nested preferences from Smart Profile
  preferences?: {
    seat?: string;
    meal?: string;
    airline?: string;
  };
  // Chat history
  currentChat?: any[]; 
  // Wishlist notes
  wishlistNotes?: { [key: string]: string };
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  isLoading: boolean;
  isFirstLaunch: boolean | null;
  // FIX #1: Added types here
  login: (email: string, password: string) => Promise<any>;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  // FIX #2: Added types here
  signup: (email: string, password: string) => Promise<any>;
  refreshProfile: () => Promise<void>;
  
  // Wishlist Logic
  wishlist: string[];
  wishlistLoading: boolean;
  wishlistNotes: { [key: string]: string };
  updateWishlistNote: (itemId: string, note: string) => Promise<void>;
  refreshFavorites: () => Promise<void>;
  addToWishlist: (itemId: string) => Promise<void>;
  removeFromWishlist: (itemId: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isFirstLaunch, setIsFirstLaunch] = useState<boolean | null>(null);

  // ... (Wishlist State and Google Auth Setup remain the same) ...
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [wishlistNotes, setWishlistNotes] = useState<{ [key: string]: string }>({});
  const [wishlistLoading, setWishlistLoading] = useState<boolean>(false);

  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: '309635782435-baamiddck86uqn4n5pt70tn3ef19u8mv.apps.googleusercontent.com', // Replace with your actual ID
    androidClientId: '309635782435-tbite6c5k8ud018i3vigch5eafnvh72j.apps.googleusercontent.com', // Replace with your actual ID
    webClientId: '309635782435-baamiddck86uqn4n5pt70tn3ef19u8mv.apps.googleusercontent.com', // Replace with your actual ID
    redirectUri: makeRedirectUri({ scheme: 'autovoyagenew' }),
  });

  useEffect(() => {
    if (response?.type === 'success') {
      const { id_token } = response.params;
      const credential = GoogleAuthProvider.credential(id_token);
      signInWithCredential(auth, credential).catch(error => console.error(error));
    }
  }, [response]);

  useEffect(() => {
    const checkFirstLaunch = async () => {
      const hasOpenedBefore = await AsyncStorage.getItem('@hasOpenedBefore');
      if (hasOpenedBefore === null) {
        setIsFirstLaunch(true);
        await AsyncStorage.setItem('@hasOpenedBefore', 'true');
      } else {
        setIsFirstLaunch(false);
      }
    };
    checkFirstLaunch();
  }, []);

  const fetchUserData = useCallback(async (uid: string) => {
    try {
      const docRef = doc(db, 'users', uid);
      const docSnap = await getDoc(docRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserProfile(data as UserProfile);
        setWishlistNotes(data.wishlistNotes || {});
      } else {
        await setDoc(docRef, { isOnboarded: false, wishlistNotes: {} }, { merge: true });
        setUserProfile({ isOnboarded: false });
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await fetchUserData(currentUser.uid);
      } else {
        setUser(null);
        setUserProfile(null);
      }
      setTimeout(() => setIsLoading(false), 2000);
    });
    return () => unsubscribe();
  }, [fetchUserData]);

  // --- ACTIONS ---
  const loginWithGoogle = async () => { await promptAsync(); };

  // FIX #3: Added types here
  const login = useCallback((email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password);
  }, []);
  
  const logout = useCallback(() => {
    return signOut(auth);
  }, []);
  
  // FIX #4: Added types here
  const signup = useCallback(async (email: string, password: string) => {
    return createUserWithEmailAndPassword(auth, email, password);
  }, []);

  const refreshProfile = useCallback(async () => { if (user) await fetchUserData(user.uid); }, [user, fetchUserData]);
  const refreshFavorites = useCallback(async () => { if (user) await fetchUserData(user.uid); }, [user, fetchUserData]);

  // --- WISHLIST LOGIC (Placeholders) ---
  const addToWishlist = useCallback(async (itemId: string) => { if (user) console.log('Adding to wishlist', itemId); }, [user]);
  const removeFromWishlist = useCallback(async (itemId: string) => { if (user) console.log('Removing from wishlist', itemId); }, [user]);
  const updateWishlistNote = useCallback(async (itemId: string, note: string) => { if (user) console.log('Updating note', itemId, note); }, [user]);

  return (
    <AuthContext.Provider value={{ 
      user, userProfile, isLoading, isFirstLaunch,
      login, loginWithGoogle, logout, signup, refreshProfile,
      wishlist, wishlistLoading, addToWishlist, removeFromWishlist,
      wishlistNotes, updateWishlistNote, refreshFavorites
    }}>
      {children}
    </AuthContext.Provider>
  );
};