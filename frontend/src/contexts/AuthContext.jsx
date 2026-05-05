import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api, { authAPI } from '../api';   // ← use unified API layer

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user,    setUser]    = useState(null);
  const [token,   setToken]   = useState(() => localStorage.getItem('owms_token'));
  const [loading, setLoading] = useState(true);

  const login = useCallback(async (email, password) => {
    const res = await authAPI.login({ email, password });
    const { token: t, user: u } = res.data;
    localStorage.setItem('owms_token', t);
    setToken(t);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('owms_token');
    setToken(null);
    setUser(null);
  }, []);

  // Restore session on mount / token change
  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('owms:unauthorized', handleUnauthorized);

    const restore = async () => {
      // If we already have a user, don't restore (unless we explicitly want to refresh)
      if (user || !token) { 
        setLoading(false); 
        return; 
      }

      try {
        const res = await authAPI.me();
        if (res.data?.success) {
          setUser(res.data.user);
        } else {
          logout();
        }
      } catch (err) {
        console.error('Session restoration failed:', err);
        logout();
      } finally {
        setLoading(false);
      }
    };
    restore();
    return () => window.removeEventListener('owms:unauthorized', handleUnauthorized);
  }, [token, logout, user]);

  return (
    <AuthContext.Provider value={{ user, setUser, token, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
