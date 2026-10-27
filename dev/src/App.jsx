import { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import LoginModal from "./components/LoginModal";
import HomePage from "./pages/HomePage";
import CategoryPage from "./pages/CategoryPage";

export default function App() {
  const [loginOpen, setLoginOpen] = useState(false);

  return (
    <BrowserRouter>
      <div className="min-h-screen bg-white font-sans">
        {/* Navbar and LoginModal live outside Routes so they persist across all pages */}
        <Navbar onLoginOpen={() => setLoginOpen(true)} />

        <Routes>
          <Route
            path="/"
            element={<HomePage onLoginOpen={() => setLoginOpen(true)} />}
          />
          <Route path="/category/:slug" element={<CategoryPage />} />
          {/* Catch-all redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <Footer />
        <LoginModal isOpen={loginOpen} onClose={() => setLoginOpen(false)} />
      </div>
    </BrowserRouter>
  );
}
