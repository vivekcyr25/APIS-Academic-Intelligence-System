import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider,
  signOut,
} from 'firebase/auth';
import { auth, db, clearFirebaseCache } from '../services/firebase/config';
import { doc, onSnapshot } from 'firebase/firestore';

interface UserProfile {
  uid: string;
  id: string; // for compatibility
  name: string;
  fullName: string;
  email: string;
  photoURL: string;
  onboardingCompleted: boolean;
  lastBackupAt?: any;
  [key: string]: any;
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  error: string | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      unsubscribeProfile?.();
      unsubscribeProfile = undefined;

      if (!firebaseUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      const buildProfile = (data: Record<string, any> = {}) => {
        const rawName =
          data.name ||
          firebaseUser.displayName ||
          (firebaseUser.email ? firebaseUser.email.split('@')[0] : 'Scholar');
        const first = String(rawName).split(' ')[0] || 'Scholar';
        const cleanName =
          first.replace(/[^a-zA-Z]/g, '').charAt(0).toUpperCase() +
          first.replace(/[^a-zA-Z]/g, '').slice(1).toLowerCase();

        return {
          ...data,
          uid: firebaseUser.uid,
          id: firebaseUser.uid,
          name: cleanName || 'Scholar',
          fullName: rawName,
          email: firebaseUser.email || '',
          photoURL: data.photoURL || firebaseUser.photoURL || '',
          onboardingCompleted: data.onboardingCompleted || false,
          lastBackupAt: data.lastBackupAt || null,
        } as UserProfile;
      };

      // Do not block the login screen on Firestore — auth is enough to proceed.
      setUser(buildProfile());
      setLoading(false);

      const userRef = doc(db, 'users', firebaseUser.uid);
      unsubscribeProfile = onSnapshot(
        userRef,
        (docSnap) => {
          const data = docSnap.exists() ? docSnap.data() : {};
          setUser(buildProfile(data));
        },
        () => {
          // Keep the Firebase Auth profile if Firestore is slow/unavailable.
        }
      );
    });

    return () => {
      unsubscribeProfile?.();
      unsubscribeAuth();
    };
  }, []);

  const loginWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    try {
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      if (err?.code === 'auth/popup-closed-by-user' || err?.code === 'auth/cancelled-popup-request') {
        throw new Error('Google sign-in was cancelled.');
      }
      if (err?.code === 'auth/popup-blocked') {
        throw new Error('The Google sign-in popup was blocked. Allow popups for this site.');
      }
      throw new Error(err?.message || 'Google authentication failed.');
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      await clearFirebaseCache();
      setUser(null);
      const base = import.meta.env.BASE_URL || '/';
      window.location.href = `${base}#/login`;
    } catch (err: any) {
      throw err;
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
