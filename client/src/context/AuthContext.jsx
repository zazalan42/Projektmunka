import React, { createContext, useState, useEffect } from 'react';

// Globális kontextus a bejelentkezési adatok kezelésére (Hanna)
export const AuthContext = createContext();

// Alapértelmezett tesztfiókok (a seeds.sql alapján), ha a háttérszerver épp nem fut
const SEED_USERS = [
  { id: 1, nev: 'Zalán Főfőző (Admin)', email: 'admin@potionbrewery.hu', jelszo: 'admin123', szerepkor: 'admin', telefon: '+36301234567' },
  { id: 2, nev: 'Kalandor Béla', email: 'bela@kalandozok.hu', jelszo: 'titok123', szerepkor: 'felhasznalo', telefon: '+36309876543' },
];

function getLocalUsers() {
  try {
    const extra = JSON.parse(localStorage.getItem('potion_local_users') || '[]');
    return [...SEED_USERS, ...extra];
  } catch (e) {
    return [...SEED_USERS];
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('potion_token') || null);
  const [loading, setLoading] = useState(true);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    // Ha van tárolt tokenünk, lekérjük a user adatait
    if (token) {
      if (token.startsWith('local-token-')) {
        try {
          const saved = JSON.parse(localStorage.getItem('potion_local_user') || 'null');
          if (saved) setUser(saved);
          else logout();
        } catch (e) {
          logout();
        }
        setLoading(false);
        return;
      }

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
    const cleanEmail = email.trim().toLowerCase();
    let res;
    try {
      res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: cleanEmail, jelszo })
      });
    } catch (networkErr) {
      // Ha a szerver nem érhető el, a helyi/teszt fiókokkal ellenőrzünk
      const found = getLocalUsers().find(u => u.email.toLowerCase() === cleanEmail);
      if (!found || found.jelszo !== jelszo) {
        throw new Error('Hibás email cím vagy jelszó!');
      }
      const payload = { id: found.id, nev: found.nev, email: found.email, szerepkor: found.szerepkor };
      const localToken = `local-token-${found.id}-${Date.now()}`;
      localStorage.setItem('potion_local_user', JSON.stringify(payload));
      localStorage.setItem('potion_token', localToken);
      setToken(localToken);
      setUser(payload);
      return { message: 'Sikeres bejelentkezés!', token: localToken, user: payload };
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sikertelen bejelentkezés');

    localStorage.setItem('potion_token', data.token);
    setToken(data.token);
    setUser(data.user);
    return data;
  };

  const register = async (nev, email, jelszo, telefon) => {
    const cleanEmail = email.trim().toLowerCase();
    let res;
    try {
      res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nev: nev.trim(), email: cleanEmail, jelszo, telefon })
      });
    } catch (networkErr) {
      // Ha a szerver nem érhető el, helyben mentjük az új fiókot
      const all = getLocalUsers();
      if (all.some(u => u.email.toLowerCase() === cleanEmail)) {
        throw new Error('Ezzel az email címmel már regisztráltak!');
      }
      const newUser = {
        id: Date.now(),
        nev: nev.trim(),
        email: cleanEmail,
        jelszo,
        telefon: telefon || '',
        szerepkor: 'felhasznalo'
      };
      const extra = JSON.parse(localStorage.getItem('potion_local_users') || '[]');
      localStorage.setItem('potion_local_users', JSON.stringify([...extra, newUser]));
      return { message: 'Sikeres regisztráció!', userId: newUser.id };
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Sikertelen regisztráció');
    return data;
  };

  const logout = () => {
    localStorage.removeItem('potion_token');
    localStorage.removeItem('potion_local_user');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, register, logout, isAdmin: user?.szerepkor === 'admin' }}>
      {children}
    </AuthContext.Provider>
  );
}
