import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService } from '../services/authService';
import { AUTH_TOKEN_STORAGE_KEY, AUTH_USER_STORAGE_KEY } from '../utils/navigationState';

const AuthContext = createContext({
  user: null,
  token: '',
  isAuthenticated: false,
  isAdmin: false,
  checkingSession: false,
  setSession: () => {},
  clearSession: () => {},
  logout: async () => {},
  updateUser: () => {},
});

function readStoredUser() {
  try {
    const raw = localStorage.getItem(AUTH_USER_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function readStoredToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_STORAGE_KEY) || '';
  } catch {
    return '';
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken);
  const [user, setUser] = useState(readStoredUser);
  const [checkingSession, setCheckingSession] = useState(Boolean(readStoredToken()));

  const setSession = useCallback((nextToken, nextUser) => {
    setToken(nextToken || '');
    setUser(nextUser || null);
    try {
      if (nextToken) {
        localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, nextToken);
      } else {
        localStorage.removeItem(AUTH_TOKEN_STORAGE_KEY);
      }
      if (nextUser) {
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const clearSession = useCallback(() => {
    setSession('', null);
  }, [setSession]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // Ignore network errors during logout
    } finally {
      clearSession();
    }
  }, [clearSession]);

  const updateUser = useCallback((nextUser) => {
    setUser(nextUser);
    try {
      if (nextUser) {
        localStorage.setItem(AUTH_USER_STORAGE_KEY, JSON.stringify(nextUser));
      } else {
        localStorage.removeItem(AUTH_USER_STORAGE_KEY);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    let active = true;
    if (!token) {
      setCheckingSession(false);
      return undefined;
    }

    authService
      .getMe()
      .then((res) => {
        if (active && res?.data) {
          updateUser(res.data);
        }
      })
      .catch((err) => {
        if (active && err.status === 401) {
          clearSession();
        }
      })
      .finally(() => {
        if (active) setCheckingSession(false);
      });

    return () => {
      active = false;
    };
  }, [token, clearSession, updateUser]);

  useEffect(() => {
    function handleUnauthorized() {
      clearSession();
    }
    window.addEventListener('stageva:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('stageva:unauthorized', handleUnauthorized);
  }, [clearSession]);

  const value = useMemo(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token && user),
      isAdmin: user?.role === 'admin',
      checkingSession,
      setSession,
      clearSession,
      logout,
      updateUser,
    }),
    [user, token, checkingSession, setSession, clearSession, logout, updateUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
