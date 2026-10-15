import React, { createContext, useState, useEffect, useContext } from 'react';
import { AuthContext } from './AuthContext';

// Kosár állapotkezelő kontextus (Hanna)
export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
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

  const updateQuantity = async (cartItemId, newQuantity) => {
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
    if (!token) {
      localStorage.removeItem('potion_guest_cart');
    }
  };

  // Összes darabszám a fejléc számláló jelvényhez
  const totalItemCount = cartItems.reduce((acc, item) => acc + item.mennyiseg, 0);

  return (
    <CartContext.Provider value={{
      cartItems,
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
