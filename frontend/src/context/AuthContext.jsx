import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('vs_expense_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('vs_expense_token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('vs_expense_token');
      if (storedToken) {
        try {
          const saved = localStorage.getItem('vs_expense_user');
          const parsed = saved ? JSON.parse(saved) : null;
          if (parsed?.role === 'ROLE_ADMIN') {
            const res = await authApi.getMe();
            const updated = { ...res.data, role: 'ROLE_ADMIN' };
            setUser(updated);
            localStorage.setItem('vs_expense_user', JSON.stringify(updated));
          } else if (parsed?.role === 'ROLE_MEMBER') {
            setUser(parsed);
          }
        } catch (err) {
          logout();
        }
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = async (username, password) => {
    const res = await authApi.login({ username, password });
    const { token: jwtToken, ...userData } = res.data;
    const adminUser = { ...userData, role: 'ROLE_ADMIN' };
    localStorage.setItem('vs_expense_token', jwtToken);
    localStorage.setItem('vs_expense_user', JSON.stringify(adminUser));
    setToken(jwtToken);
    setUser(adminUser);
    return res.data;
  };

  const memberLogin = async (phone) => {
    const res = await authApi.memberLogin({ phone });
    const { token: jwtToken, role, member } = res.data;
    const memberUser = {
      ...member,
      role: 'ROLE_MEMBER',
    };
    localStorage.setItem('vs_expense_token', jwtToken);
    localStorage.setItem('vs_expense_user', JSON.stringify(memberUser));
    setToken(jwtToken);
    setUser(memberUser);
    return res.data;
  };

  const logout = () => {
    localStorage.removeItem('vs_expense_token');
    localStorage.removeItem('vs_expense_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, isAuthenticated: !!token, loading, login, memberLogin, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
