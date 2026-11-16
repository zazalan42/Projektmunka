import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

// Kosár állapotkezelő kontextus (Hanna)
export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  // Egyedi főzetek (kevergető): nincs hozzájuk termék a szerveren, ezért külön, csak a böngészőben tároljuk őket
  const [customItems, setCustomItems] = useState(() => {
    try { return JSON.parse(localStorage.getItem('potion_custom_cart')) || []; } catch (e) { return []; }
  });
  useEffect(() => {
    localStorage.setItem('potion_custom_cart', JSON.stringify(customItems));
  }, [customItems]);
  const isCustomId = (id) => typeof id === 'string' && id.startsWith('custom-');
  const { user, token } = useContext(AuthContext);

  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  // Ha a felhasználó bejelentkezik, betöltjük a kosarát a szerverről
  useEffect(() => {
    if (token) {
      fetch(`${API_BASE_URL}/cart`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => res.ok ? res.json() : [])
        .then(items => setCartItems(items))
        .catch(err => console.error('Kosár lekérési hiba:', err));
    } else {
      // Vendég felhasználó: lokális localStorage kosár
      const local = localStorage.getItem('potion_guest_cart');
      if (local) {
        try { setCartItems(JSON.parse(local)); } catch (e) {}
      }
    }
  }, [token]);

  // Mentés vendég kosárba
  useEffect(() => {
    if (!token) {
      localStorage.setItem('potion_guest_cart', JSON.stringify(cartItems));
    }
  }, [cartItems, token]);

  const addToCart = async (product, quantity = 1) => {
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/cart`, {
          method: 'POST',
          headers: { 
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}` 
          },
          body: JSON.stringify({ termekId: product.id, mennyiseg: quantity })
        });
        // Újratöltjük a kosarat
        const res = await fetch(`${API_BASE_URL}/cart`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const updated = await res.json();
        setCartItems(updated);
      } catch (err) {
        console.error('Hiba kosárba tételkor:', err);
      }
    } else {
      // Lokális kosár frissítés
      setCartItems(prev => {
        const exist = prev.find(i => i.id === product.id);
        if (exist) {
          return prev.map(i => i.id === product.id ? { ...i, mennyiseg: i.mennyiseg + quantity } : i);
        } else {
          return [...prev, { ...product, termek_id: product.id, mennyiseg: quantity }];
        }
      });
    }
  };

  const addCustomPotion = (potion) => {
    setCustomItems(prev => [...prev, { ...potion, id: `custom-${Date.now()}`, mennyiseg: 1 }]);
  };

  const updateQuantity = async (cartItemId, newQuantity) => {
    if (isCustomId(cartItemId)) {
      setCustomItems(prev => newQuantity <= 0
        ? prev.filter(i => i.id !== cartItemId)
        : prev.map(i => i.id === cartItemId ? { ...i, mennyiseg: newQuantity } : i));
      return;
    }

    if (newQuantity <= 0) {
      return removeFromCart(cartItemId);
    }

    if (token) {
      await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ mennyiseg: newQuantity })
      });
      setCartItems(prev => prev.map(i => i.id === cartItemId ? { ...i, mennyiseg: newQuantity } : i));
    } else {
      setCartItems(prev => prev.map(i => i.id === cartItemId ? { ...i, mennyiseg: newQuantity } : i));
    }
  };

  const removeFromCart = async (cartItemId) => {
    if (isCustomId(cartItemId)) {
      setCustomItems(prev => prev.filter(i => i.id !== cartItemId));
      return;
    }

    if (token) {
      await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      setCartItems(prev => prev.filter(i => i.id !== cartItemId));
    } else {
      setCartItems(prev => prev.filter(i => i.id !== cartItemId));
    }
  };

  const clearCart = () => {
    setCartItems([]);
    setCustomItems([]);
    if (!token) {
      localStorage.removeItem('potion_guest_cart');
    }
  };

  // Összes darabszám a fejléc számláló jelvényhez
  // A kosár tartalma: a szerveres/vendég tételek és az egyedi főzetek együtt
  const allItems = [...cartItems, ...customItems];
  const totalItemCount = allItems.reduce((acc, item) => acc + item.mennyiseg, 0);

  return (
    <CartContext.Provider value={{
      cartItems: allItems,
      addCustomPotion,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      totalItemCount
    }}>
      {children}
    </CartContext.Provider>
  );
}
