import React, { createContext, useContext, useEffect, useState } from 'react';

interface UserProfile {
  id: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  isSubscribed: boolean;
  subscriptionExpiry: number | null;
  createdAt: number;
  role?: string;
  isAdmin?: boolean;
}

interface AuthContextType {
  user: any;
  profile: UserProfile | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: false });

export const useAuth = () => useContext(AuthContext);

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);

  // Firebase Auth is loaded lazily: immediately for returning signed-in users
  // (local hint) or deep links, otherwise on first user interaction. This keeps
  // the auth SDK out of the initial page load for visitors.
  useEffect(() => {
    let cancelled = false;
    let started = false;
    let unsubAuth: (() => void) | undefined;

    const startAuth = async () => {
      if (started) return;
      started = true;
      try {
        const [{ onAuthStateChanged }, { auth }] = await Promise.all([
          import('firebase/auth'),
          import('../lib/firebaseApp'),
        ]);
        if (cancelled) return;
        unsubAuth = onAuthStateChanged(
          auth,
          (u) => {
            if (cancelled) return;
            setUser(u);
            try {
              if (u) localStorage.setItem('lcd_auth_hint', '1');
              else localStorage.removeItem('lcd_auth_hint');
            } catch { /* storage unavailable */ }
            if (!u) setProfile(null);
          },
          (err) => console.warn("Auth state error:", err),
        );
      } catch (err) {
        console.warn("Could not initialize Firebase Auth:", err);
      }
    };
    const trigger = () => { void startAuth(); };

    let hasHint = false;
    try {
      hasHint = localStorage.getItem('lcd_auth_hint') === '1';
    } catch { /* storage unavailable */ }
    const isDeepLink = typeof window !== 'undefined' && (window.location.pathname !== '/' || window.location.search.length > 1);
    if (hasHint || isDeepLink) void startAuth();

    window.addEventListener('pointerdown', trigger, { once: true });
    window.addEventListener('keydown', trigger, { once: true });
    window.addEventListener('scroll', trigger, { once: true, passive: true });
    window.addEventListener('lcd-auth-hint', trigger);

    return () => {
      cancelled = true;
      if (unsubAuth) unsubAuth();
      window.removeEventListener('pointerdown', trigger);
      window.removeEventListener('keydown', trigger);
      window.removeEventListener('scroll', trigger);
      window.removeEventListener('lcd-auth-hint', trigger);
    };
  }, []);

  // Profile data uses Firestore; load the Firestore SDK only when a user is signed in.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    let unsubscribeProfile: (() => void) | undefined;
    const profileSafetyTimer = setTimeout(() => setLoading(false), 2000);

    (async () => {
      try {
        const [{ doc, onSnapshot }, { db }] = await Promise.all([
          import('firebase/firestore'),
          import('../lib/firebase'),
        ]);
        if (cancelled) return;
        unsubscribeProfile = onSnapshot(
          doc(db, 'users', user.uid),
          (docSnap) => {
            if (cancelled) return;
            if (docSnap.exists()) {
              setProfile(docSnap.data() as UserProfile);
            }
            setLoading(false);
          },
          (err) => {
            console.warn("Firestore user profile snapshot error:", err);
            setLoading(false);
          },
        );
      } catch (err) {
        console.warn("Could not load Firestore profile:", err);
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      clearTimeout(profileSafetyTimer);
      if (unsubscribeProfile) unsubscribeProfile();
    };
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
