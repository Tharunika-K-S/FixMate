import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import { getCurrentUser, loginUser, logoutUser, registerUser } from '../api/authApi';

export const AuthContext = createContext(null);

const TOKEN_STORAGE_KEY = 'fixmate_token';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)));

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextUser, nextToken) => {
    localStorage.setItem(TOKEN_STORAGE_KEY, nextToken);
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!storedToken) {
      clearSession();
      setLoading(false);
      return null;
    }

    try {
      const response = await getCurrentUser();
      setUser(response.data.user);
      setToken(storedToken);
      return response.data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const handleUnauthorized = () => {
      clearSession();
    };

    window.addEventListener('fixmate:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('fixmate:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const login = useCallback(
    async (credentials) => {
      const response = await loginUser(credentials);
      const { user: loggedInUser, token: jwtToken } = response.data;
      persistSession(loggedInUser, jwtToken);
      return response;
    },
    [persistSession]
  );

  const register = useCallback(
    async (payload) => {
      const response = await registerUser(payload);
      const { user: registeredUser, token: jwtToken } = response.data;
      persistSession(registeredUser, jwtToken);
      return response;
    },
    [persistSession]
  );

  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } catch {
      // Stateless JWT logout still clears local session if request fails
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      role: user?.role || null,
      isAuthenticated: Boolean(user && token),
      loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, token, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
