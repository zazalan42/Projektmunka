import React, { useState } from 'react';
import { X, ChevronDown, ChevronRight, Sparkles } from 'lucide-react';
import './SideMenu.css';

// Dinamikus kategóriákkal és almenü animációval bővített Drawer (Ricsi)
function SideMenu({ isOpen, onClose, onSelectCategory }) {
  const [categoriesOpen, setCategoriesOpen] = useState(true);

  if (!isOpen) return null;

  const categories = [
    { id: 1, name: 'Elixírek' },
    { id: 2, name: 'Varázsitalok' },
    { id: 3, name: 'Olajak' },
    { id: 4, name: 'Minden Egyéb' }
  ];

  const handleCategoryClick = (catId) => {
    if (onSelectCategory) {
      onSelectCategory(catId);
    }
    onClose();
  };

  return (
    <>
      <div className="drawer-overlay" onClick={onClose}></div>

      <aside className="side-menu-drawer animate-slide-in">
        <div className="drawer-header">
          <div className="drawer-title-group">
            <Sparkles size={20} className="gold-icon" />
            <span className="drawer-title">Potion Brewery</span>
          </div>
          <button className="close-btn" onClick={onClose} aria-label="Bezárás">
            <X size={22} />
          </button>
        </div>

        <nav className="drawer-nav">
          <a href="/" className="nav-item main-link" onClick={onClose}>
            ⚗️ Főoldal
          </a>

          {/* Termékek lenyíló fül */}
          <div className="nav-group">
            <div 
              className="nav-item group-header"
              onClick={() => setCategoriesOpen(!categoriesOpen)}
            >
              <span>🧪 Termékek</span>
              {categoriesOpen ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
            </div>

            {categoriesOpen && (
              <div className="submenu animate-fade-in">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    className="submenu-item"
                    onClick={() => handleCategoryClick(cat.id)}
                  >
                    • {cat.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <a href="#blog" className="nav-item main-link" onClick={onClose}>
            📜 Blog
          </a>
          <a href="#akciok" className="nav-item main-link" onClick={onClose}>
            🔥 Akciók
          </a>
          <a href="#kapcsolat" className="nav-item main-link" onClick={onClose}>
            📬 Kapcsolat
          </a>
        </nav>
      </aside>
    </>
  );
}

export default SideMenu;
