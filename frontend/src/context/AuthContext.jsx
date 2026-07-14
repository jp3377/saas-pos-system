import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('tillo_token'));
  const [user, setUser] = useState(null);
  const [business, setBusiness] = useState(null);
  const [loading, setLoading] = useState(true);

  const hydrate = useCallback(async () => {
    const t = localStorage.getItem('tillo_token');
    if (!t) { setLoading(false); return; }
    try {
      const res = await authAPI.me();
      setUser(res.data.user);
      setBusiness(res.data.business);
    } catch {
      localStorage.removeItem('tillo_token');
      setToken(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { hydrate(); }, [hydrate]);

  const register = async (payload) => {
    const res = await authAPI.register(payload);
    localStorage.setItem('tillo_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    setBusiness(res.data.business);
    return res.data;
  };

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    localStorage.setItem('tillo_token', res.data.token);
    setToken(res.data.token);
    setUser(res.data.user);
    setBusiness(res.data.business);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('tillo_token');
    setToken(null);
    setUser(null);
    setBusiness(null);
  };

  const refreshBusiness = async () => {
    const res = await authAPI.me();
    setUser(res.data.user);
    setBusiness(res.data.business);
  };

  return (
    <AuthContext.Provider value={{
      token, user, business, loading,
      isLoggedIn: !!token && !!user,
      isOwner: user?.role === 'owner',
      register, login, logout, refreshBusiness,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
