import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';

// Alapvető útvonalak a webshophoz
function App() {
  return (
    <BrowserRouter>
      <div className="app-container">
        <Routes>
          <Route path="/" element={<div className="page-placeholder">Főoldal (Hamarosan)</div>} />
          <Route path="/termekek" element={<div className="page-placeholder">Termékek lista</div>} />
          <Route path="/rendelesek" element={<div className="page-placeholder">Saját rendeléseim</div>} />
          <Route path="/admin" element={<div className="page-placeholder">Adminisztrációs pult</div>} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;
