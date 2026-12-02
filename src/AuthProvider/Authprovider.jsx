import { useCallback, useEffect, useState } from 'react';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  GoogleAuthProvider,
  signInWithPopup,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { app } from '../firebase-config/firebase';
import axiosPublic from '../api/axiosPublic';
import { registerUnauthorizedHandler } from '../api/axiosSecure';
import { AuthContext } from '../context/authContext';

let auth = null;
try {
  if (app) {
    auth = getAuth(app);
  }
} catch (error) {
  console.warn('Firebase Auth unavailable:', error.message);
}

const googleProvider = new GoogleAuthProvider();

function ensureAuthConfigured() {
  if (!auth) {
    return Promise.reject(
      new Error('Firebase is not configured. Add VITE_apiKey and Firebase keys to .env.local')
    );
  }
  return null;
}

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(() => Boolean(auth));

  const exchangeFirebaseTokenForJWT = useCallback(async (firebaseUser) => {
    const idToken = await firebaseUser.getIdToken();
    const { data } = await axiosPublic.post('/api/auth/jwt', { idToken });
    if (data?.token) {
      localStorage.setItem('access-token', data.token);
    }
    return data?.token;
  }, []);

  const createUser = (email, password) => {
    const missing = ensureAuthConfigured();
    if (missing) return missing;
    setLoading(true);
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const loginUser = (email, password) => {
    const missing = ensureAuthConfigured();
    if (missing) return missing;
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const googleLogin = () => {
    const missing = ensureAuthConfigured();
    if (missing) return missing;
    setLoading(true);
    return signInWithPopup(auth, googleProvider);
  };

  const resetPassword = (email) => {
    const missing = ensureAuthConfigured();
    if (missing) return missing;
    return sendPasswordResetEmail(auth, email);
  };

  const logOut = useCallback(async () => {
    setLoading(true);
    localStorage.removeItem('access-token');
    try {
      if (auth) {
        await signOut(auth);
      }
    } finally {
      setUser(null);
      setLoading(false);
    }
  }, []);

  const updateUserProfile = async (name, photoURL) => {
    if (!auth?.currentUser) return;
    await updateProfile(auth.currentUser, {
      displayName: name,
      ...(photoURL ? { photoURL } : {}),
    });
    await auth.currentUser.reload();
    setUser(auth.currentUser);
  };

  useEffect(() => {
    registerUnauthorizedHandler(async () => {
      localStorage.removeItem('access-token');
      if (auth) {
        await signOut(auth);
      }
    });
  }, []);

  useEffect(() => {
    if (!auth) return undefined;

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        try {
          await exchangeFirebaseTokenForJWT(currentUser);
          setUser(currentUser);
        } catch (error) {
          console.error('JWT exchange failed:', error);
          localStorage.removeItem('access-token');
          setUser(currentUser);
        } finally {
          setLoading(false);
        }
      } else {
        localStorage.removeItem('access-token');
        setUser(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [exchangeFirebaseTokenForJWT]);

  const authInfo = {
    user,
    loading,
    setLoading,
    createUser,
    loginUser,
    googleLogin,
    logOut,
    resetPassword,
    updateUserProfile,
    exchangeFirebaseTokenForJWT,
  };

  return <AuthContext.Provider value={authInfo}>{children}</AuthContext.Provider>;
};

export default AuthProvider;
