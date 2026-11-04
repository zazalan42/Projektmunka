import React from 'react';
import { Link } from 'react-router-dom';
import PotionBottle from '../components/PotionBottle';
import './ComingSoon.css';

// Helyőrző oldal az új funkciónak, amíg el nem döntjük, mi kerüljön ide
function ComingSoon() {
  return (
    <section className="coming-soon">
      <PotionBottle categoryName="Elixírek" size={120} animate />
      <h1>Hamarosan érkezik</h1>
      <p>
        Az alkimistáink még az üstnél állnak, és valami újat főznek.
        Nézz vissza hamarosan!
      </p>
      <Link to="/termekek" className="btn-primary">Addig nézz körül a polcokon</Link>
    </section>
  );
}

export default ComingSoon;
