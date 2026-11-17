import React, { createContext, useState, useEffect } from 'react';

// Globális kontextus a bejelentkezési adatok kezelésére (Hanna)
export const AuthContext = createContext();

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

// A szerver hibaüzenete, vagy ha nem JSON jött vissza, egy általános szöveg
async function readJson(res) {
  try {
    return await res.json();
  } catch (_) {
    return {};
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    const saved = localStorage.getItem('potion_token');
    // A régi, szerver nélküli "local-token" bejelentkezéseket már nem fogadjuk el
    if (saved && saved.startsWith('local-token-')) {
      localStorage.removeItem('potion_token');
      localStorage.removeItem('potion_local_user');
      localStorage.removeItem('potion_local_users');
      return null;
    }
    return saved || null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Ha van tárolt tokenünk, lekérjük a user adatait
    if (!token) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    fetch(`${API_BASE_URL}/auth/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(async (res) => {
        if (!active) return;
        if (res.ok) {
          setUser(await res.json());
        } else if (res.status === 401 || res.status === 403 || res.status === 404) {
          // Lejárt vagy érvénytelen token: kijelentkeztetjük a felhasználót
          logout();
        }
      })
      // Hálózati hibánál nem dobjuk el a tokent (pl. épp újraindul a szerver)
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, [token]);

  const login = async (email, jelszo) => {
    let res;
    try {
      res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), jelszo })
      });
    } catch (_) {
      throw new Error('A szerver nem érhető el. Próbáld újra később!');
    }

    const data = await readJson(res);
    if (!res.ok) throw new Error(data.error || 'Sikertelen bejelentkezés');

    localStorage.setItem('potion_token', data.token);
    setUser(data.user);
    setToken(data.token);
    return data;
  };

  const register = async (nev, email, jelszo, telefon) => {
    let res;
    try {
      res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nev: nev.trim(), email: email.trim().toLowerCase(), jelszo, telefon })
      });
    } catch (_) {
      throw new Error('A szerver nem érhető el. Próbáld újra később!');
    }

    const data = await readJson(res);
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
