import { createContext, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { PIN_COORDS } from '../utils/geo';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('hl_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [location, setLocation] = useState(() => ({ ...PIN_COORDS['302001'], pincode: '302001' }));
  const [cart, setCart] = useState({ items: [], subtotal: 0 });

  const refreshCart = async () => {
    if (!user) {
      setCart({ items: [], subtotal: 0 });
      return;
    }
    try {
      const data = await api.getCart();
      setCart(data);
    } catch {
      setCart({ items: [], subtotal: 0 });
    }
  };

  useEffect(() => {
    refreshCart();
  }, [user?.id]);

  const login = async (email, password) => {
    const res = await api.login(email, password);
    localStorage.setItem('hl_token', res.token);
    localStorage.setItem('hl_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const register = async (payload) => {
    const res = await api.register(payload);
    localStorage.setItem('hl_token', res.token);
    localStorage.setItem('hl_user', JSON.stringify(res.user));
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('hl_token');
    localStorage.removeItem('hl_user');
    setUser(null);
    setCart({ items: [], subtotal: 0 });
  };

  const refreshUser = async () => {
    if (!user) return;
    const res = await api.me();
    if (res.user) {
      localStorage.setItem('hl_user', JSON.stringify(res.user));
      setUser(res.user);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, refreshUser, location, setLocation, cart, refreshCart }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
