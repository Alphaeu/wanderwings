import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getErrorMessage, getToken, saveToken } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    if (!getToken()) {
      setUser(null);
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.get('/auth/profile');
      setUser(data);
    } catch {
      saveToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const authenticate = useCallback(async (endpoint, payload) => {
    const { data } = await api.post(endpoint, payload);
    saveToken(data.token);
    try {
      const profile = await api.get('/auth/profile');
      setUser(profile.data);
      return profile.data;
    } catch (error) {
      saveToken(null);
      setUser(null);
      throw new Error(getErrorMessage(error, 'Could not load your account.'));
    }
  }, []);

  const login = useCallback(payload => authenticate('/auth/login', payload), [authenticate]);
  const register = useCallback(payload => authenticate('/auth/register', payload), [authenticate]);
  const logout = useCallback(() => {
    saveToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshProfile: loadProfile }),
    [user, loading, login, register, logout, loadProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
