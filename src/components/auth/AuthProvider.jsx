import React, { useState, useEffect } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { getVerify, postLogin, postSignup } from '../../services/auth';
import { UNAUTHORIZED_EVENT } from '../../services/amphead-api';

const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  

  const signup = (email, password, firstName) => {
    postSignup(email, password, firstName)
      .then(user => setCurrentUser(user))
      .finally(() => setLoading(false));
  };

  // Resolves to null on success, or an error message to show the user.
  const login = (email, password) =>
    postLogin(email, password)
      .then(user => {
        setCurrentUser(user);
        return null;
      })
      .catch(err => err?.message || 'Login failed. Please try again.')
      .finally(() => setLoading(false));

  useEffect(() => {
    getVerify()
      .then(user => setCurrentUser(user))
      .catch(() => setCurrentUser(null))
      .finally(() => setLoading(false));
  }, []);

  // An announcement write got a 401 (expired or invalid session): drop the
  // user so PrivateRoute sends them back to /login.
  useEffect(() => {
    const handleUnauthorized = () => setCurrentUser(null);
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
    return () =>
      window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const authState = {
    currentUser,
    loading,
    signup,
    login
  };

  return (
    <AuthContext.Provider value={authState}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
