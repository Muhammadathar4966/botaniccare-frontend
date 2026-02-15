import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useContext, useEffect, useState } from 'react';
import { authApi } from '../../src/services/api';
import messaging from '@react-native-firebase/messaging';


type Role = 'ADMIN' | 'USER';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  phone?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string, fcmToken?: string) => Promise<AuthUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

export const AuthProvider = ({ children }: any) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // 🔁 Restore session
  useEffect(() => {
    (async () => {
      const storedToken = await AsyncStorage.getItem('token');
      const storedUser = await AsyncStorage.getItem('user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }

      setLoading(false);
    })();
  }, []);

  // ✅ LOGIN (WITH OPTIONAL FCM TOKEN)
  const login = async (email: string, password: string, fcmToken?: string) => {
    const res = await authApi.login({
      email,
      password,
      fcmToken, // 🔥 SAFE: backend ignore kare agar na ho
    });

    await AsyncStorage.setItem('token', res.token);
    await AsyncStorage.setItem('user', JSON.stringify(res.user));

    setToken(res.token);
    setUser(res.user);

    return res.user;
  };

  const logout = async () => {
  try {
    const fcmToken = await messaging().getToken();

    if (token && fcmToken) {
      await authApi.logout(token, fcmToken);
    }
  } catch (error) {
    console.log('⚠️ Logout API failed:',);
  }

  await AsyncStorage.clear();
  setUser(null);
  setToken(null);
};

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
