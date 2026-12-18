import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem('stockpilot_token'),
      AsyncStorage.getItem('stockpilot_user'),
    ]).then(([storedToken, storedUser]) => {
      setToken(storedToken);
      try {
        setUser(storedUser ? JSON.parse(storedUser) : null);
      } catch {
        setUser(null);
        AsyncStorage.removeItem('stockpilot_user');
      }
    }).catch(() => {
      setToken(null);
      setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    const token = data.token || data.accessToken;
    const profile = data.user || { name: email.split('@')[0], email };
    if (!token) throw new Error('The API did not return a login token');
    await AsyncStorage.setItem('stockpilot_token', token);
    await AsyncStorage.setItem('stockpilot_user', JSON.stringify(profile));
    setToken(token);
    setUser(profile);
  };

  const logout = async () => {
    await AsyncStorage.multiRemove(['stockpilot_token', 'stockpilot_user']);
    setToken(null);
    setUser(null);
  };

  const value = useMemo(() => ({ token, user, loading, login, logout }), [token, user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
