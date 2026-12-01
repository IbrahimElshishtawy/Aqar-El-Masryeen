'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { getFirebaseServices } from '@/lib/firebase/client';
import { StaffRole, UserProfile } from '@/types/domain';

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  error: string | null;
  isAuthorized: boolean;
  isAdmin: boolean;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  signOut: () => Promise<void>;
  hasRole: (roles: StaffRole[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const ALLOWED_STAFF_ROLES: StaffRole[] = ['admin', 'partner_1', 'partner_2'];

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUserProfile = useCallback(async (user: FirebaseUser): Promise<UserProfile | null> => {
    const { db } = getFirebaseServices();
    const userDocRef = doc(db, 'users', user.uid);
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      return null;
    }
    const data = snap.data() as UserProfile;
    if (!data.isActive || !ALLOWED_STAFF_ROLES.includes(data.role)) {
      return null;
    }
    return {
      ...data,
      uid: user.uid,
      email: data.email || user.email || '',
    };
  }, []);

  useEffect(() => {
    const { auth } = getFirebaseServices();
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoading(true);
      setError(null);
      if (!user) {
        setFirebaseUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const loaded = await loadUserProfile(user);
        if (!loaded) {
          setError('هذا الحساب غير مصرح له بالدخول إلى لوحة الإدارة والمحاسبة.');
          setFirebaseUser(null);
          setProfile(null);
          await firebaseSignOut(auth);
        } else {
          setFirebaseUser(user);
          setProfile(loaded);
        }
      } catch (err) {
        console.error('Failed to verify user profile:', err);
        setError('تعذر التحقق من صلاحيات الحساب.');
        setFirebaseUser(null);
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [loadUserProfile]);

  const signIn = useCallback(
    async (email: string, password: string): Promise<UserProfile> => {
      setError(null);
      const { auth } = getFirebaseServices();
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const loaded = await loadUserProfile(credential.user);
      if (!loaded) {
        await firebaseSignOut(auth);
        throw new Error('هذا الحساب غير مفعل أو لا يملك صلاحية الدخول للنظام الإداري.');
      }
      setFirebaseUser(credential.user);
      setProfile(loaded);
      return loaded;
    },
    [loadUserProfile]
  );

  const signOut = useCallback(async () => {
    const { auth } = getFirebaseServices();
    await firebaseSignOut(auth);
    setFirebaseUser(null);
    setProfile(null);
  }, []);

  const hasRole = useCallback(
    (roles: StaffRole[]) => {
      if (!profile) return false;
      return roles.includes(profile.role);
    },
    [profile]
  );

  const value: AuthContextValue = {
    firebaseUser,
    profile,
    loading,
    error,
    isAuthorized: Boolean(firebaseUser && profile && profile.isActive),
    isAdmin: profile?.role === 'admin',
    signIn,
    signOut,
    hasRole,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
