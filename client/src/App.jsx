import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider, CartContext } from './context/CartContext';

import Layout from './components/Layout';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import SideMenu from './components/SideMenu';
import CartDrawer from './components/CartDrawer';
import SearchModal from './components/SearchModal';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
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
import AuthPage from './pages/AuthPage';

import AdminLayout from './components/AdminLayout';
import AdminProducts from './pages/AdminProducts';
import AdminAddProduct from './pages/AdminAddProduct';
import AdminOrders from './pages/AdminOrders';
import AdminBlogList from './pages/AdminBlogList';
import AdminBlogEditor from './pages/AdminBlogEditor';

function MainShop() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [registerOpen, setRegisterOpen] = useState(false);

  // Oldalcím: a főoldalon "Potion Point - Főoldal", máshol csak "Potion Point"
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    document.title = location.pathname === '/' ? 'Potion Point - Főoldal' : 'Potion Point';
  }, [location.pathname]);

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
                onToggleProfile={() => setProfileOpen(!profileOpen)}
                cartCount={totalItemCount}
              />
            }
            footer={<Footer />}
          >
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
              <Route path="/bejelentkezes" element={<AuthPage initialMode="login" />} />
              <Route path="/regisztracio" element={<AuthPage initialMode="register" />} />
              <Route path="/login" element={<AuthPage initialMode="login" />} />
              <Route path="/register" element={<AuthPage initialMode="register" />} />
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
            </Routes>
          </Layout>

          {/* Slide Drawerek és Modálok */}
          <SideMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
          <CartDrawer 
            isOpen={cartOpen} 
            onClose={() => setCartOpen(false)}
            cartItems={cartItems}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onProceedToCheckout={() => window.location.href = '/checkout'}
          />
          <SearchModal 
            isOpen={searchOpen} 
            onClose={() => setSearchOpen(false)} 
            onAddToCart={addToCart}
          />
          <ProfileDropdown 
            isOpen={profileOpen} 
            onClose={() => setProfileOpen(false)}
            onOpenLogin={() => navigate('/bejelentkezes')}
            onOpenRegister={() => navigate('/regisztracio')}
          />
          <LoginModal 
            isOpen={loginOpen} 
            onClose={() => setLoginOpen(false)}
            onSwitchToRegister={() => { setLoginOpen(false); setRegisterOpen(true); }}
          />
          <RegisterModal 
            isOpen={registerOpen} 
            onClose={() => setRegisterOpen(false)}
            onSwitchToLogin={() => { setRegisterOpen(false); setLoginOpen(true); }}
          />
        </>
      )}
    </CartContext.Consumer>
  );
}

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <MainShop />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
