import React, { createContext, useState, useEffect } from 'react';

// Globális kontextus a bejelentkezési adatok kezelésére (Hanna)
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('potion_token') || null);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    // Ha van tárolt tokenünk, lekérjük a user adatait
    if (token) {
      fetch(`${API_BASE_URL}/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : null)
        .then(userData => {
          if (userData) {
            setUser(userData);
          } else {
            logout();
          }
        })
        .catch(() => logout())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, jelszo) => {
    const res = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, jelszo })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sikertelen bejelentkezés');

    localStorage.setItem('potion_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (nev, email, jelszo, telefon) => {
    const res = await fetch(`${API_BASE_URL}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nev, email, jelszo, telefon })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sikertelen regisztráció');
    return data;
  };

  const logout = () => {
    localStorage.removeItem('potion_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAdmin: user?.szerepkor === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}
