import React, { createContext, useContext, useEffect, useState } from 'react';
import { CMS } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('cms_token'));
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('cms_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    async function validateToken() {
      if (!token) {
        setInitialized(true);
        return;
      }

      try {
        const profile = await CMS.getMe(token);
        setUser(profile);
      } catch (err) {
        logout();
      } finally {
        setInitialized(true);
      }
    }

    validateToken();
  }, [token]);

  function login(newToken, newUser) {
    localStorage.setItem('cms_token', newToken);
    localStorage.setItem('cms_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }

  function logout() {
    localStorage.removeItem('cms_token');
    localStorage.removeItem('cms_user');
    setToken(null);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, initialized }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
