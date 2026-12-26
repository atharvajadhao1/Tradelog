import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi } from '../api/authApi';
import { getStoredToken, setStoredToken } from '../api/client';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { setTheme } = useTheme();

  const applyUserTheme = useCallback(
    (u) => {
      if (u?.themePreference === 'light' || u?.themePreference === 'dark') {
        setTheme(u.themePreference);
      }
    },
    [setTheme]
  );

  useEffect(() => {
    let mounted = true;
    async function hydrate() {
      const token = getStoredToken();
      if (!token) {
        if (mounted) setLoading(false);
        return;
      }
      try {
        const data = await authApi.me();
        if (mounted) {
          setUser(data.user);
          applyUserTheme(data.user);
        }
      } catch {
        setStoredToken(null);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    hydrate();
    return () => {
      mounted = false;
    };
  }, [applyUserTheme]);

  useEffect(() => {
    const onUnauthorized = () => setUser(null);
    window.addEventListener('tradelog:unauthorized', onUnauthorized);
    return () => window.removeEventListener('tradelog:unauthorized', onUnauthorized);
  }, []);

  const login = async (credentials) => {
    const data = await authApi.login(credentials);
    setStoredToken(data.token);
    setUser(data.user);
    applyUserTheme(data.user);
    return data.user;
  };

  const register = async (payload) => {
    const data = await authApi.register(payload);
    setStoredToken(data.token);
    setUser(data.user);
    applyUserTheme(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch {
      // clear local session regardless of network outcome
    }
    setStoredToken(null);
    setUser(null);
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    applyUserTheme(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        currency: user?.currency || 'USD',
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
