import React, { useState, useEffect, useRef } from 'react';
import { Leaf, Gem, Droplets, Sprout, Feather, Sparkles, X, RotateCcw, Check, ShoppingBag, Wand2 } from 'lucide-react';
import Cauldron from '../components/Cauldron';
import PotionBottle from '../components/PotionBottle';
import { useThemeLang } from '../context/ThemeLangContext';
import { tint, shade, blend } from '../utils/color';
import {
  INGREDIENT_CATEGORIES,
  INGREDIENTS_BY_ID,
  MAX_INGREDIENTS,
  DEFAULT_LIQUID,
  brewPrice,
  canAddIngredient,
} from '../data/ingredients';
import './PotionBuilder.css';

const ICONS = { leaf: Leaf, gem: Gem, droplets: Droplets, sprout: Sprout, feather: Feather, sparkles: Sparkles };

const rand = (min, max) => min + Math.random() * (max - min);

// Puff és fröccsenés adatai: a részecskék véletlenszerűek, de bedobásonként egyszer jönnek létre
function makePoof(color) {
  return {
    id: `${Date.now()}-${Math.random()}`,
    color,
    sparks: Array.from({ length: 10 }, (_, i) => ({
      angle: -170 + i * 17 + rand(-5, 5),
      dist: rand(60, 125),
      size: rand(4, 8),
      delay: rand(0, 0.08),
    })),
    drops: Array.from({ length: 6 }, () => ({
      dx: rand(-95, 95),
      up: -rand(60, 115),
      size: rand(6, 11),
      delay: rand(0, 0.1),
    })),
  };
}

// Egyszerű névjavaslat az első és az utolsó hozzávalóból
function suggestName(picked) {
  if (picked.length < 2) return '';
  const first = picked[0].nev.split(/[\s-]/)[0];
  const last = picked[picked.length - 1].nev.split(/[\s-]/)[0];
  return `${first}–${last} Elixír`;
}

const orbVars = (color) => ({ '--c': color, '--c-light': tint(color, 0.55), '--c-dark': shade(color, 0.4) });

// Egyedi főzet kevergető: hozzávalók húzása az üstbe, majd elnevezés és kosárba tétel
function PotionBuilder({ onAddCustomPotion, onOpenCart }) {
  const { t, fmt } = useThemeLang();
  const [picked, setPicked] = useState([]);
  const [dragging, setDragging] = useState(null);
  const [isOver, setIsOver] = useState(false);
  const [poofs, setPoofs] = useState([]);
  const [pulse, setPulse] = useState(0);
  const [showComplete, setShowComplete] = useState(false);
  const [name, setName] = useState('');
  const [brewing, setBrewing] = useState(false);
  const [added, setAdded] = useState(false);
  const [announcement, setAnnouncement] = useState('');

  const enterCount = useRef(0);
  const brewTimer = useRef(null);
  const stageRef = useRef(null);

  const full = picked.length >= MAX_INGREDIENTS;
  // Tele üstnél minden, egyébként az üstben már benne lévő hozzávaló zárolva van
  const isLocked = (ing) => !canAddIngredient(picked, ing);
  const liquidColor = picked.length ? picked[picked.length - 1].szin : DEFAULT_LIQUID;
  const potionColor = blend(picked.map((i) => i.szin), DEFAULT_LIQUID);
  const potionLook = { color: potionColor, light: tint(potionColor, 0.55), dark: shade(potionColor, 0.45) };
  const price = brewPrice(picked);

  // A harmadik hozzávaló után egy kis szünet, hogy a puff és a színváltás látszódjon, aztán jön a kész állapot
  useEffect(() => {
    if (picked.length === MAX_INGREDIENTS) {
      const t = setTimeout(() => setShowComplete(true), 1200);
      return () => clearTimeout(t);
    }
    setShowComplete(false);
  }, [picked.length]);

  useEffect(() => () => clearTimeout(brewTimer.current), []);

  // Telefonon a kész főzet nem ragad, ezért odagörgetünk, ha a felhasználó lejjebb volt
  useEffect(() => {
    if (showComplete && window.matchMedia('(max-width: 960px)').matches) {
      stageRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [showComplete]);

  const addIngredient = (ing) => {
    if (isLocked(ing)) return;
    setPicked((prev) => (canAddIngredient(prev, ing) ? [...prev, ing] : prev));

    const poof = makePoof(ing.szin);
    setPoofs((prev) => [...prev, poof]);
    setTimeout(() => setPoofs((prev) => prev.filter((p) => p.id !== poof.id)), 1100);

    setPulse((p) => p + 1);
    setAnnouncement(t('builder.announce', { name: ing.nev, n: Math.min(picked.length + 1, MAX_INGREDIENTS), max: MAX_INGREDIENTS }));
  };

  const removeAt = (index) => {
    setPicked((prev) => prev.filter((_, i) => i !== index));
  };

  const reset = () => {
    clearTimeout(brewTimer.current);
    setPicked([]);
    setName('');
    setBrewing(false);
    setAdded(false);
    setShowComplete(false);
  };

  // ---------- Drag and drop (HTML5) ----------

  const handleDragStart = (e, ing) => {
    e.dataTransfer.setData('text/plain', ing.id);
    e.dataTransfer.effectAllowed = 'copy';
    // A húzás közben csak a színes gömb látszik, nem az egész gomb
    const orb = e.currentTarget.querySelector('.ingredient-orb');
    if (orb) e.dataTransfer.setDragImage(orb, orb.offsetWidth / 2, orb.offsetHeight / 2);
    setDragging(ing);
  };

  const handleDragEnd = () => {
    setDragging(null);
    setIsOver(false);
    enterCount.current = 0;
  };

  // A dragenter/dragleave a gyerekelemeknél is lefut, ezért számláljuk a belépéseket
  const dropProps = {
    onDragEnter: (e) => {
      if (full) return;
      e.preventDefault();
      enterCount.current += 1;
      setIsOver(true);
    },
    onDragOver: (e) => {
      if (full) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
    },
    onDragLeave: () => {
      enterCount.current = Math.max(0, enterCount.current - 1);
      if (enterCount.current === 0) setIsOver(false);
    },
    onDrop: (e) => {
      e.preventDefault();
      const ing = INGREDIENTS_BY_ID[e.dataTransfer.getData('text/plain')] || dragging;
      enterCount.current = 0;
      setIsOver(false);
      setDragging(null);
      if (ing) addIngredient(ing);
    },
  };

  // ---------- Főzés és kosárba tétel ----------

  const handleBrew = () => {
    const trimmed = name.trim();
    if (!trimmed || brewing || added) return;

    setBrewing(true);
    brewTimer.current = setTimeout(() => {
      if (onAddCustomPotion) {
        onAddCustomPotion({
          nev: trimmed,
          ar: price,
          leiras: picked.map((i) => i.nev).join(', '),
          kategoria_nev: 'Egyedi főzet',
          egyedi: true,
          szin: potionColor,
          osszetevok: picked.map((i) => i.id),
        });
      }
      setBrewing(false);
      setAdded(true);
    }, 1100);
  };

  const statusText =
    picked.length === 0
      ? t('builder.statusEmpty')
      : full
        ? t('builder.statusFull')
        : `${picked.length}/${MAX_INGREDIENTS} · ${MAX_INGREDIENTS - picked.length} ${t('builder.statusRemaining')}`;

  return (
    <div className="builder-page" style={{ '--potion': potionColor }}>
      <header className="builder-hero">
        <span className="builder-eyebrow">{t('builder.eyebrow')}</span>
        <h1>{t('builder.title')}</h1>
        <p>{t('builder.subtitle')}</p>
      </header>

      <div className="builder-layout">
        {/* Bal oldal: hozzávalók polcokon */}
        <div className="builder-shelves">
          {INGREDIENT_CATEGORIES.map((cat, index) => {
            const Icon = ICONS[cat.ikon];
            return (
              <section key={cat.id} className="shelf-card" style={{ '--i': index }} aria-label={cat.nev}>
                <div className="shelf-card-head">
                  <span className="shelf-card-icon"><Icon size={18} /></span>
                  <div>
                    <h2>{cat.nev}</h2>
                    <p>{cat.leiras}</p>
                  </div>
                </div>

                <ul className="shelf-row">
                  {cat.hozzavalok.map((ing) => (
                    <li key={ing.id}>
                      <button
                        type="button"
                        className={`ingredient ${dragging?.id === ing.id ? 'is-dragging' : ''} ${isLocked(ing) ? 'is-locked' : ''}`}
                        style={orbVars(ing.szin)}
                        draggable={!isLocked(ing)}
                        onDragStart={(e) => handleDragStart(e, ing)}
                        onDragEnd={handleDragEnd}
                        onClick={() => addIngredient(ing)}
                        title={ing.hatas}
                        aria-label={t('builder.addAria', { name: ing.nev })}
                        disabled={isLocked(ing)}
                      >
                        <span className="ingredient-orb"><Icon size={20} /></span>
                        <span className="ingredient-name">{ing.nev}</span>
                        <span className="ingredient-price">{fmt(ing.ar)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
                <div className="shelf-board" />
              </section>
            );
          })}
        </div>

        {/* Jobb oldal: az üst, majd a kész főzet */}
        <aside ref={stageRef} className={`builder-stage-col ${showComplete ? 'is-complete-col' : ''}`}>
          <div className={`builder-stage ${showComplete ? 'is-complete' : ''}`}>
            {/* 1. állapot: az üst */}
            <div className="stage-pane stage-cauldron" inert={showComplete ? '' : undefined}>
              <Cauldron
                liquidColor={liquidColor}
                glowColor={dragging?.szin}
                isOver={isOver}
                pulse={pulse}
                poofs={poofs}
                dropProps={dropProps}
                label={t('builder.cauldronAria')}
              />

              <ol className="slots" aria-label={t('builder.slotsAria')}>
                {Array.from({ length: MAX_INGREDIENTS }).map((_, i) => {
                  const ing = picked[i];
                  return (
                    <li key={i}>
                      {ing ? (
                        <button
                          type="button"
                          className="slot slot-filled"
                          style={orbVars(ing.szin)}
                          onClick={() => removeAt(i)}
                          aria-label={t('builder.removeAria', { name: ing.nev })}
                          title={t('builder.removeTitle', { name: ing.nev })}
                        >
                          <X size={16} />
                        </button>
                      ) : (
                        <span className="slot slot-empty">{i + 1}</span>
                      )}
                    </li>
                  );
                })}
              </ol>

              <p className="stage-status">{statusText}</p>
              {picked.length > 0 && (
                <p className="stage-price">{t('builder.expectedPrice')} <strong>{fmt(price)}</strong></p>
              )}
              {picked.length > 0 && !full && (
                <button type="button" className="text-btn" onClick={reset}>
                  <RotateCcw size={14} /> {t('builder.restart')}
                </button>
              )}
            </div>

            {/* 2. állapot: kész főzet */}
            <div className="stage-pane stage-complete" inert={showComplete ? undefined : ''}>
              <div className={`complete-bottle ${brewing ? 'is-brewing' : ''} ${added ? 'is-done' : ''}`}>
                <div className="complete-spotlight" style={{ backgroundColor: potionColor }} />
                <div className="complete-float">
                  {showComplete && (
                    <PotionBottle
                      key={potionColor}
                      categoryName="Varázsitalok"
                      look={potionLook}
                      size={190}
                      animate
                    />
                  )}
                </div>
                <div className="complete-shadow" />
              </div>

              <h2 className="complete-title">{added ? t('builder.inCartTitle') : t('builder.completeTitle')}</h2>
              <p className="complete-ingredients">{picked.map((i) => i.nev).join(' · ')}</p>

              {!added ? (
                <div className="complete-form">
                  <label className="name-label" htmlFor="potion-name">{t('builder.nameLabel')}</label>
                  <div className="name-field">
                    <input
                      id="potion-name"
                      className="name-input"
                      type="text"
                      value={name}
                      maxLength={36}
                      placeholder={t('builder.namePlaceholder')}
                      autoComplete="off"
                      onChange={(e) => setName(e.target.value)}
                      onKeyDown={(e) => { if (e.key === 'Enter') handleBrew(); }}
                    />
                    <button
                      type="button"
                      className="name-suggest"
                      onClick={() => setName(suggestName(picked))}
                      title={t('builder.nameSuggest')}
                      aria-label={t('builder.nameSuggest')}
                    >
                      <Wand2 size={16} />
                    </button>
                  </div>

                  <p className="complete-price">{fmt(price)}</p>

                  <button
                    type="button"
                    className="brew-btn"
                    onClick={handleBrew}
                    disabled={!name.trim() || brewing}
                  >
                    {brewing ? (
                      <><span className="brew-spinner" aria-hidden="true" /> {t('builder.brewing')}</>
                    ) : (
                      <><ShoppingBag size={18} /> {t('builder.brewBtn')}</>
                    )}
                  </button>

                  <button type="button" className="text-btn" onClick={reset}>
                    <RotateCcw size={14} /> {t('builder.brewAnother')}
                  </button>
                </div>
              ) : (
                <div className="complete-form">
                  <p className="done-name"><Check size={18} /> „{name.trim()}”</p>
                  <button type="button" className="brew-btn" onClick={onOpenCart}>
                    <ShoppingBag size={18} /> {t('builder.openCart')}
                  </button>
                  <button type="button" className="text-btn" onClick={reset}>
                    <RotateCcw size={14} /> {t('builder.brewAnother')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </aside>
      </div>

      <p className="visually-hidden" role="status" aria-live="polite">{announcement}</p>
    </div>
  );
}

export default PotionBuilder;
