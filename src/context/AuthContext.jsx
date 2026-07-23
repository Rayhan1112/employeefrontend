import React, { createContext, useContext, useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { authService } from '../services';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem('hrms_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('hrms_token') || null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (token && !user) {
      authService.getProfile()
        .then(res => {
          if (res.success) {
            setUser(res.data);
            localStorage.setItem('hrms_user', JSON.stringify(res.data));
          }
        })
        .catch(() => {
          logout();
        });
    }
  }, [token]);

  const login = async (credentials) => {
    setLoading(true);
    try {
      const res = await authService.login(credentials);
      if (res.success || res.token || res.data?.token) {
        const token = res.token || res.data?.token;
        const userData = res.user || res.data;
        setToken(token);
        setUser(userData);
        localStorage.setItem('hrms_token', token);
        localStorage.setItem('hrms_user', JSON.stringify(userData));
        toast.success(`Welcome back, ${userData.name || 'User'}!`);
        return userData;
      }
    } catch (err) {
      return null;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userDataInput) => {
    setLoading(true);
    try {
      const res = await authService.register(userDataInput);
      if (res.success || res.token || res.data?.token) {
        const token = res.token || res.data?.token;
        const userData = res.user || res.data;
        setToken(token);
        setUser(userData);
        localStorage.setItem('hrms_token', token);
        localStorage.setItem('hrms_user', JSON.stringify(userData));
        toast.success(`Account created! Welcome, ${userData.name || 'User'}!`);
        return userData;
      }
    } catch (err) {
      return null;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('hrms_token');
    localStorage.removeItem('hrms_user');
    toast.success('Logged out successfully');
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
