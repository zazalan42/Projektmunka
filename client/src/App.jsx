import React, { useState, useEffect, useContext, lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { CartProvider, CartContext } from './context/CartContext';
import { ThemeLangProvider, useThemeLang } from './context/ThemeLangContext';

import Layout from './components/Layout';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SideMenu from './components/SideMenu';
import CartDrawer from './components/CartDrawer';
import SearchModal from './components/SearchModal';
import LoginModal from './components/LoginModal';
import ProfileDropdown from './components/ProfileDropdown';

import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import MyOrders from './pages/MyOrders';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import Contact from './pages/Contact';
import PotionBuilder from './pages/PotionBuilder';

import AdminLayout from './components/AdminLayout';

// Az admin oldalakat csak megnyitáskor töltjük be, így a vásárlók kisebb csomagot kapnak
const AdminProducts = lazy(() => import('./pages/AdminProducts'));
const AdminAddProduct = lazy(() => import('./pages/AdminAddProduct'));
const AdminOrders = lazy(() => import('./pages/AdminOrders'));
const AdminBlogList = lazy(() => import('./pages/AdminBlogList'));
const AdminBlogEditor = lazy(() => import('./pages/AdminBlogEditor'));

// Ismeretlen útvonal: rövid üzenet és link a főoldalra
function NotFound() {
  const { t } = useThemeLang();
  return (
    <div className="status-message">
      <strong>{t('notFound.title')}</strong>
      <Link to="/" className="view-all-link">{t('notFound.back')}</Link>
    </div>
  );
}

function MainShop() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState('login');

  const { user } = useContext(AuthContext);
  const location = useLocation();
  const navigate = useNavigate();

  // Oldalcím: a főoldalon "Potion Point - Főoldal", máshol csak "Potion Point"
  useEffect(() => {
    document.title = location.pathname === '/' ? 'Potion Point - Főoldal' : 'Potion Point';
  }, [location.pathname]);

  // Ha valaki közvetlenül a régi /bejelentkezes vagy /regisztracio URL-re érkezik,
  // megnyitjuk a modált és a főoldalra irányítjuk
  useEffect(() => {
    const p = location.pathname;
    if (p === '/bejelentkezes' || p === '/login') {
      setAuthModalMode('login');
      setAuthModalOpen(true);
      navigate('/', { replace: true });
    } else if (p === '/regisztracio' || p === '/register') {
      setAuthModalMode('register');
      setAuthModalOpen(true);
      navigate('/', { replace: true });
    }
  }, [location.pathname, navigate]);

  // Jobb felső profil ikon: kijelentkezve azonnal az Auth Modalt nyitja meg,
  // bejelentkezve pedig a felhasználói profil panelt
  const handleProfileClick = () => {
    if (!user) {
      setAuthModalMode('login');
      setAuthModalOpen(true);
    } else {
      setProfileOpen((prev) => !prev);
    }
  };

  return (
    <CartContext.Consumer>
      {({ cartItems, addToCart, addCustomPotion, updateQuantity, removeFromCart, totalItemCount }) => (
        <>
          <Layout
            header={
              <Navbar 
                onOpenMenu={() => setMenuOpen(true)}
                onOpenSearch={() => setSearchOpen(true)}
                onOpenCart={() => setCartOpen(true)}
                onProfileClick={handleProfileClick}
                cartCount={totalItemCount}
              />
            }
            footer={<Footer />}
          >
            <Suspense fallback={<div className="skeleton detail-skeleton" />}>
            <Routes>
              <Route path="/" element={<Home onAddToCart={addToCart} />} />
              <Route path="/termekek" element={<Shop onAddToCart={addToCart} />} />
              <Route path="/termekek/:id" element={<ProductDetail onAddToCart={addToCart} />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogPost />} />
              <Route path="/sajat-fozet" element={<PotionBuilder onAddCustomPotion={addCustomPotion} onOpenCart={() => setCartOpen(true)} />} />
              {/* A régi "Hamarosan" cím átirányít az új főzetkeverőre */}
              <Route path="/hamarosan" element={<Navigate to="/sajat-fozet" replace />} />
              <Route path="/kapcsolat" element={<Contact />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/rendeles-sikeres" element={<OrderSuccess />} />
              <Route path="/rendelesek" element={<MyOrders />} />
              <Route path="/profil" element={<MyOrders />} />

              {/* Védett Admin útvonalak */}
              <Route path="/admin" element={<Navigate to="/admin/termekek" replace />} />
              <Route path="/admin/termekek" element={<AdminLayout><AdminProducts /></AdminLayout>} />
              <Route path="/admin/uj-termek" element={<AdminLayout><AdminAddProduct /></AdminLayout>} />
              <Route path="/admin/rendelesek" element={<AdminLayout><AdminOrders /></AdminLayout>} />
              <Route path="/admin/blog" element={<AdminLayout><AdminBlogList /></AdminLayout>} />
              <Route path="/admin/blog/uj" element={<AdminLayout><AdminBlogEditor key="uj" /></AdminLayout>} />
              <Route path="/admin/blog/:id/szerkesztes" element={<AdminLayout><AdminBlogEditor key="szerkesztes" /></AdminLayout>} />

              {/* A régi belépő címek: a fenti effect megnyitja a modált és átirányít */}
              {['/bejelentkezes', '/login', '/regisztracio', '/register'].map((p) => (
                <Route key={p} path={p} element={null} />
              ))}

              <Route path="*" element={<NotFound />} />
            </Routes>
            </Suspense>
          </Layout>

          {/* Slide Drawerek és Modálok */}
          <SideMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
          <CartDrawer 
            isOpen={cartOpen} 
            onClose={() => setCartOpen(false)}
            cartItems={cartItems}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onProceedToCheckout={() => navigate('/checkout')}
          />
          <SearchModal 
            isOpen={searchOpen} 
            onClose={() => setSearchOpen(false)} 
            onAddToCart={addToCart}
          />
          <ProfileDropdown 
            isOpen={profileOpen} 
            onClose={() => setProfileOpen(false)}
            onOpenLogin={() => { setAuthModalMode('login'); setAuthModalOpen(true); }}
            onOpenRegister={() => { setAuthModalMode('register'); setAuthModalOpen(true); }}
          />
          <LoginModal 
            isOpen={authModalOpen} 
            initialMode={authModalMode}
            onClose={() => setAuthModalOpen(false)}
          />
        </>
      )}
    </CartContext.Consumer>
  );
}

function App() {
  return (
    <ThemeLangProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <MainShop />
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeLangProvider>
  );
}

export default App;
