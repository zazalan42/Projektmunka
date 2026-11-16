import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

// Kosár állapotkezelő kontextus (Hanna)
export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('potion_guest_cart')) || [];
    } catch (_) {
      return [];
    }
  });

  // Egyedi főzetek (kevergető): külön tároljuk őket a böngészőben
  const [customItems, setCustomItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('potion_custom_cart')) || [];
    } catch (_) {
      return [];
    }
  });

  const { token } = useContext(AuthContext);
  const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

  useEffect(() => {
    localStorage.setItem('potion_custom_cart', JSON.stringify(customItems));
  }, [customItems]);

  useEffect(() => {
    localStorage.setItem('potion_guest_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const isCustomId = (id) => typeof id === 'string' && id.startsWith('custom-');

  // Ha a felhasználó bejelentkezik, összefésüljük vagy betöltjük a szerveres kosarat
  useEffect(() => {
    if (token) {
      fetch(`${API_BASE_URL}/cart`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(res => (res.ok ? res.json() : null))
        .then(items => {
          if (Array.isArray(items) && items.length > 0) {
            setCartItems(items);
          }
        })
        .catch(() => {});
    }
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
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ termekId: product.id, mennyiseg: quantity })
        });
        const res = await fetch(`${API_BASE_URL}/cart`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const updated = await res.json();
          if (Array.isArray(updated) && updated.length > 0) {
            setCartItems(updated);
          }
        }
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

    setCartItems(prev => prev.map(i => (i.id === cartItemId ? { ...i, mennyiseg: newQuantity } : i)));

    if (token) {
      try {
        await fetch(`${API_BASE_URL}/cart/${cartItemId}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`
          },
          body: JSON.stringify({ mennyiseg: newQuantity })
        });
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
          headers: { 'Authorization': `Bearer ${token}` }
        });
      } catch (_) {}
    }
  };

  const clearCart = async () => {
    setCartItems([]);
    setCustomItems([]);
    localStorage.removeItem('potion_guest_cart');
    localStorage.removeItem('potion_custom_cart');
    if (token) {
      try {
        await fetch(`${API_BASE_URL}/cart`, {
          method: 'DELETE',
          headers: { 'Authorization': `Bearer ${token}` }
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
