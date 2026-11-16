import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from './AuthContext';

// Kosár állapotkezelő kontextus (Hanna)
// Vendégként a böngészőben tároljuk a kosarat (az id itt a termék id-ja),
// bejelentkezve a szerver kosara az irányadó (ott az id a kosártétel id-ja, a termek_id a termékcé).
export const CartContext = createContext();

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

function readStored(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return Array.isArray(value) ? value : [];
  } catch (_) {
    return [];
  }
}

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => readStored('potion_guest_cart'));

  // Egyedi főzetek (kevergető): külön tároljuk őket a böngészőben
  const [customItems, setCustomItems] = useState(() => readStored('potion_custom_cart'));

  const { token, logout } = useContext(AuthContext);
  const prevToken = useRef(token);
  const cartRef = useRef(cartItems);
  cartRef.current = cartItems;

  useEffect(() => {
    localStorage.setItem('potion_custom_cart', JSON.stringify(customItems));
  }, [customItems]);

  // A böngészőben csak a vendég kosarat őrizzük meg, a szerveres tételeket nem
  useEffect(() => {
    if (!token) localStorage.setItem('potion_guest_cart', JSON.stringify(cartItems));
  }, [cartItems, token]);

  const isCustomId = (id) => typeof id === 'string' && id.startsWith('custom-');
  const authHeaders = (extra = {}) => ({ ...extra, 'Authorization': `Bearer ${token}` });

  const loadServerCart = async (authToken = token) => {
    const res = await fetch(`${API_BASE_URL}/cart`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    // Lejárt vagy érvénytelen token: kijelentkeztetjük a felhasználót
    if (res.status === 401) {
      logout();
      return;
    }
    if (!res.ok) return;
    const items = await res.json();
    if (Array.isArray(items)) setCartItems(items);
  };

  // Belépéskor a vendég kosár tételeit átvisszük a szerverre, majd betöltjük a szerveres kosarat.
  // Kilépéskor a szerveres kosár tételeit eltüntetjük (ne lássa a következő felhasználó).
  useEffect(() => {
    const wasLoggedIn = Boolean(prevToken.current);
    prevToken.current = token;

    if (!token) {
      if (wasLoggedIn) {
        setCartItems([]);
        localStorage.removeItem('potion_guest_cart');
      }
      return;
    }

    let active = true;
    const guestItems = cartRef.current.filter(i => !i.felhasznalo_id);

    (async () => {
      try {
        for (const item of guestItems) {
          await fetch(`${API_BASE_URL}/cart`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ termekId: item.termek_id || item.id, mennyiseg: item.mennyiseg })
          });
        }
        if (guestItems.length > 0) localStorage.removeItem('potion_guest_cart');
        if (active) await loadServerCart(token);
      } catch (_) {}
    })();

    return () => { active = false; };
  }, [token]);

  const updateLocalCartAdd = (product, quantity) => {
    setCartItems(prev => {
      const targetId = product.termek_id || product.id;
      const exist = prev.find(i => Number(i.termek_id || i.id) === Number(targetId));
      if (exist) {
        return prev.map(i =>
          Number(i.termek_id || i.id) === Number(targetId)
            ? { ...i, mennyiseg: i.mennyiseg + quantity }
            : i
        );
      }
      return [...prev, { ...product, id: targetId, termek_id: targetId, mennyiseg: quantity }];
    });
  };

  const addToCart = async (product, quantity = 1) => {
    // Azonnali lokális frissítés a gyors visszajelzésért
    updateLocalCartAdd(product, quantity);

    if (token) {
      try {
        await fetch(`${API_BASE_URL}/cart`, {
          method: 'POST',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ termekId: product.termek_id || product.id, mennyiseg: quantity })
        });
        // A szerver ellenőrzi a készletet, ezért mindig az ő állapotát vesszük át
        await loadServerCart();
      } catch (_) {}
    }
  };

  const addCustomPotion = (potion) => {
    setCustomItems(prev => [...prev, { ...potion, id: `custom-${Date.now()}`, mennyiseg: 1 }]);
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (isCustomId(cartItemId)) {
      setCustomItems(prev =>
        newQuantity <= 0
          ? prev.filter(i => i.id !== cartItemId)
          : prev.map(i => (i.id === cartItemId ? { ...i, mennyiseg: newQuantity } : i))
      );
      return;
    }

    if (newQuantity <= 0) {
      return removeFromCart(cartItemId);
    }

    // Készletnél többet nem engedünk a kosárba tenni
    const item = cartItems.find(i => i.id === cartItemId);
    if (item && item.keszlet_db !== undefined && newQuantity > item.keszlet_db) return;

    setCartItems(prev => prev.map(i => (i.id === cartItemId ? { ...i, mennyiseg: newQuantity } : i)));

    if (token) {
      try {
        const res = await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
          method: 'PUT',
          headers: authHeaders({ 'Content-Type': 'application/json' }),
          body: JSON.stringify({ mennyiseg: newQuantity })
        });
        if (!res.ok) await loadServerCart();
      } catch (_) {}
    }
  };

  const removeFromCart = async (cartItemId) => {
    if (isCustomId(cartItemId)) {
      setCustomItems(prev => prev.filter(i => i.id !== cartItemId));
      return;
    }

    setCartItems(prev => prev.filter(i => i.id !== cartItemId));

    if (token) {
      try {
        await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
          method: 'DELETE',
          headers: authHeaders()
        });
      } catch (_) {}
    }
  };

  // Rendelés után ürítjük a kosarat (az egyedi főzeteket is)
  const clearCart = async () => {
    setCartItems([]);
    localStorage.removeItem('potion_guest_cart');
    setCustomItems([]);
    localStorage.removeItem('potion_custom_cart');
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/cart`, {
          method: 'DELETE',
          headers: authHeaders()
        });
      } catch (_) {}
    }
  };

  const allItems = [...cartItems, ...customItems];
  const totalItemCount = allItems.reduce((acc, item) => acc + item.mennyiseg, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems: allItems,
        addToCart,
        addCustomPotion,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItemCount
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
