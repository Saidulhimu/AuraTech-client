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

const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const exchangeFirebaseTokenForJWT = useCallback(async (firebaseUser) => {
    const idToken = await firebaseUser.getIdToken();
    const { data } = await axiosPublic.post('/api/auth/jwt', { idToken });
    if (data?.token) {
      localStorage.setItem('access-token', data.token);
    }
    return data?.token;
  }, []);

  const createUser = (email, password) => {
    setLoading(true);
    return createUserWithEmailAndPassword(auth, email, password);
  };

  const loginUser = (email, password) => {
    setLoading(true);
    return signInWithEmailAndPassword(auth, email, password);
  };

  const googleLogin = () => {
    setLoading(true);
    return signInWithPopup(auth, googleProvider);
  };

  const resetPassword = (email) => {
    return sendPasswordResetEmail(auth, email);
  };

  const logOut = useCallback(async () => {
    setLoading(true);
    localStorage.removeItem('access-token');
    try {
      await signOut(auth);
    } finally {
      setUser(null);
      setLoading(false);
    }
  }, []);

  const updateUserProfile = async (name, photoURL) => {
    if (!auth.currentUser) return;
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
      await signOut(auth);
    });
  }, []);

  useEffect(() => {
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
