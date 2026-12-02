import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  isFirebaseConfigured,
  signInWithGoogle,
  signInWithEmail,
  signUpWithEmail,
  signOutUser,
  subscribeAuth,
} from '../services/firebase';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsub = subscribeAuth((u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const loginWithGoogle = async () => {
    setError(null);
    try {
      await signInWithGoogle();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Google sign-in failed.');
      return false;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setError(null);
    try {
      await signInWithEmail(email, password);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.');
      return false;
    }
  };

  const signupWithEmail = async (
    name: string,
    email: string,
    password: string
  ) => {
    setError(null);
    try {
      await signUpWithEmail(name, email, password);
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-up failed.');
      return false;
    }
  };

  const logout = async () => {
    setError(null);
    try {
      await signOutUser();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-out failed.');
    }
  };

  return {
    user,
    loading,
    error,
    isConfigured: isFirebaseConfigured,
    loginWithGoogle,
    loginWithEmail,
    signupWithEmail,
    logout,
  };
}
