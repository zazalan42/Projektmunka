import React, { createContext, useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from './AuthContext';
import { API_BASE_URL } from '../utils/api';
import { parseStoredCart, addToLocalCart, cartCount } from '../utils/cart';

// Kosár állapotkezelő kontextus (Hanna)
// Vendégként a böngészőben tároljuk a kosarat (az id itt a termék id-ja),
// bejelentkezve a szerver kosara az irányadó (ott az id a kosártétel id-ja, a termek_id a termékcé).
export const CartContext = createContext();

const readStored = (key) => parseStoredCart(localStorage.getItem(key));

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState(() => readStored('potion_guest_cart'));

  // Egyedi főzetek (kevergető): külön tároljuk őket a böngészőben
  const [customItems, setCustomItems] = useState(() => readStored('potion_custom_cart'));

  const { token, logout } = useContext(AuthContext);
  const prevToken = useRef(token);
  const cartRef = useRef(cartItems);
  cartRef.current = cartItems;
  // A szerveres kosár lekérések sorszáma: csak a legutóbbi válasz írhatja felül a kosarat
  // (gyors kattintásoknál egy korábbi, lassabb válasz ne hozza vissza a régi állapotot)
  const loadSeq = useRef(0);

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
    const seq = ++loadSeq.current;
    const res = await fetch(`${API_BASE_URL}/cart`, {
      headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (seq !== loadSeq.current) return;
    // Lejárt vagy érvénytelen token: kijelentkeztetjük a felhasználót
    if (res.status === 401) {
      logout();
      return;
    }
    if (!res.ok) return;
    const items = await res.json();
    if (seq === loadSeq.current && Array.isArray(items)) setCartItems(items);
  };

  // Belépéskor a vendég kosár tételeit átvisszük a szerverre, majd betöltjük a szerveres kosarat.
  // Kilépéskor a szerveres kosár tételeit eltüntetjük (ne lássa a következő felhasználó).
  useEffect(() => {
    const wasLoggedIn = Boolean(prevToken.current);
    prevToken.current = token;
    // A még úton lévő, előző fiókhoz tartozó kosár lekérések eredményét eldobjuk
    loadSeq.current += 1;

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

  const addToCart = async (product, quantity = 1) => {
    // Azonnali lokális frissítés a gyors visszajelzésért
    setCartItems(prev => addToLocalCart(prev, product, quantity));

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

  // A véletlen utótag miatt két gyors egymás utáni főzet sem kaphat azonos azonosítót
  const addCustomPotion = (potion) => {
    const id = `custom-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    setCustomItems(prev => [...prev, { ...potion, id, mennyiseg: 1 }]);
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
    // Egy épp úton lévő kosár lekérés ne hozza vissza a tételeket
    loadSeq.current += 1;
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

  return (
    <CartContext.Provider
      value={{
        cartItems: allItems,
        addToCart,
        addCustomPotion,
        updateQuantity,
        removeFromCart,
        clearCart,
        totalItemCount: cartCount(allItems)
      }}
    >
      {children}
    </CartContext.Provider>
  );
}
