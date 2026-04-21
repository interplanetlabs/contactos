'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  onAuthStateChanged, 
  User, 
  signInWithPopup, 
  signOut 
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs, deleteDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/lib/firebase';

interface AuthContextType {
  user: User | null;
  profile: any | null;
  loading: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  login: async () => {},
  logout: async () => {},
  updateProfile: async () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      try {
        setUser(user);
        
        if (user) {
          // Fetch or create profile
          const userDocRef = doc(db, 'users', user.uid);
          const userDoc = await getDoc(userDocRef);

          if (userDoc.exists()) {
            setProfile(userDoc.data());
          } else {
            try {
              // Check if there is a pre-created profile with the same email
              const usersRef = collection(db, 'users');
              const q = query(usersRef, where('email', '==', user.email));
              const snapshot = await getDocs(q);
              
              if (!snapshot.empty) {
                const preDoc = snapshot.docs[0];
                const preData = preDoc.data();
                
                const newProfile = {
                  ...preData,
                  uid: user.uid,
                  name: preData.name || user.displayName || 'Usuário',
                  photoURL: user.photoURL || '',
                  status: 'active',
                  updatedAt: serverTimestamp(),
                };
                
                await setDoc(userDocRef, newProfile);
                if (preDoc.id !== user.uid) {
                  await deleteDoc(preDoc.ref);
                }
                setProfile(newProfile);
              } else {
                throw new Error('No pre-profile found');
              }
            } catch (queryError) {
              // If query fails or no pre-profile, create new from scratch
              const isAdminEmail = user.email === 'interplanetlabs@gmail.com';
              const newProfile = {
                uid: user.uid,
                email: user.email,
                name: user.displayName || 'Usuário',
                photoURL: user.photoURL || '',
                role: isAdminEmail ? 'admin' : 'cliente',
                status: 'active',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              };
              await setDoc(userDocRef, newProfile);
              setProfile(newProfile);
            }
          }
        } else {
          setProfile(null);
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateProfile = async (data: any) => {
    if (!user) return;
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const updatedData = {
        ...data,
        updatedAt: serverTimestamp(),
      };
      await setDoc(userDocRef, updatedData, { merge: true });
      setProfile((prev: any) => ({ ...prev, ...updatedData }));
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, login, logout, updateProfile }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
