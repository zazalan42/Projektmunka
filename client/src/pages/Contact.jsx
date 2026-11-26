import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, MapPin, Clock, ChevronDown, Send, Sparkles } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import { natEgy } from '../utils/errors';
import './Contact.css';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const URES_URLAP = { nev: '', email: '', uzenet: '' };

// Egyedi, minimalista RPG osztály emblémák (SVG)
function ClassEmblem({ type }) {
  if (type === 'paladin') {
    // Paladin: Heraldikai pajzs és függőleges fénykard
    return (
      <svg viewBox="0 0 48 48" className="class-emblem-svg" aria-hidden="true">
        <path
          d="M24 6 L38 11.5 V23.5 C38 33 31.8 39.8 24 43 C16.2 39.8 10 33 10 23.5 V11.5 Z"
          fill="currentColor"
          fillOpacity="0.13"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M24 11 V36 M19 17 H29"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
        <circle cx="24" cy="17" r="2.2" fill="currentColor" />
      </svg>
    );
  }

  if (type === 'druid') {
    // Druida: Misztikus levél és természet-rúna ív
    return (
      <svg viewBox="0 0 48 48" className="class-emblem-svg" aria-hidden="true">
        <path
          d="M36 10 C20 10 11 19 11 33 C25 33 36 25 36 10 Z"
          fill="currentColor"
          fillOpacity="0.14"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M11 37 C17 29 24 22 33 15"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M21 25L27 24 M17 29L18 23"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <circle cx="35" cy="31" r="2" fill="currentColor" opacity="0.75" />
        <circle cx="14" cy="14" r="1.6" fill="currentColor" opacity="0.65" />
      </svg>
    );
  }

  if (type === 'ranger') {
    // Íjász / Ranger: Íj, nyílvessző és iránytű-csillag
    return (
      <svg viewBox="0 0 48 48" className="class-emblem-svg" aria-hidden="true">
        <path
          d="M15 9 C30 13 33 31 15 39"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
        />
        <line
          x1="15"
          y1="9"
          x2="15"
          y2="39"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeDasharray="2 2"
          opacity="0.7"
        />
        <path
          d="M11 24 H38 M32 18 L38 24 L32 30"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="23" cy="24" r="3" fill="currentColor" fillOpacity="0.2" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }

  // Mágus / Mage: Lebegő arkán kristály és keringő szikrák
  return (
    <svg viewBox="0 0 48 48" className="class-emblem-svg" aria-hidden="true">
      <polygon
        points="24,6 35,20 24,42 13,20"
        fill="currentColor"
        fillOpacity="0.15"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polyline
        points="13,20 24,24 35,20"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <line x1="24" y1="6" x2="24" y2="42" stroke="currentColor" strokeWidth="1.4" opacity="0.65" />
      <path d="M38 10 L39.5 13 L42.5 14.5 L39.5 16 L38 19 L36.5 16 L33.5 14.5 L36.5 13 Z" fill="currentColor" />
      <circle cx="10" cy="31" r="1.8" fill="currentColor" opacity="0.8" />
    </svg>
  );
}

// Lebegő varázsmadár / bagoly SVG ikon az üzenetküldő űrlap címe mellé
function MagicBirdIcon() {
  return (
    <svg viewBox="0 0 44 44" className="magic-bird-svg" aria-hidden="true">
      <defs>
        <linearGradient id="bird-grad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#9b7bff" />
          <stop offset="100%" stopColor="#5636e0" />
        </linearGradient>
      </defs>
      {/* Bagoly / varázsmadár sziluett és szárny */}
      <path
        d="M13 15 C13 9.5 17 6 22.5 6 C28 6 32 9.5 32 15 C35 17.5 36.5 21.5 35 26.5 C33.5 32 28.5 36 22.5 36 C16.5 36 11.5 32 10 26.5 C8.5 21.5 10 17.5 13 15 Z"
        fill="url(#bird-grad)"
        fillOpacity="0.16"
        stroke="url(#bird-grad)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Fülecskék / tollbóbita */}
      <path
        d="M15 9 L12 4 L18 7 M30 9 L33 4 L27 7"
        stroke="url(#bird-grad)"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      {/* Nagy bölcs szemek */}
      <circle cx="18.5" cy="16" r="3.2" fill="#fff" stroke="url(#bird-grad)" strokeWidth="1.8" />
      <circle cx="26.5" cy="16" r="3.2" fill="#fff" stroke="url(#bird-grad)" strokeWidth="1.8" />
      <circle cx="18.5" cy="16" r="1.3" fill="#1e1b4b" />
      <circle cx="26.5" cy="16" r="1.3" fill="#1e1b4b" />
      {/* Csőr és kis levélpecsétes boríték a csőrében */}
      <polygon points="22.5,18.5 20.5,21.5 24.5,21.5" fill="#f59e0b" />
      <rect
        x="16.5"
        y="24.5"
        width="12"
        height="8"
        rx="1.8"
        fill="#ffffff"
        stroke="url(#bird-grad)"
        strokeWidth="1.5"
      />
      <path d="M17 25.2 L22.5 29 L28 25.2" fill="none" stroke="url(#bird-grad)" strokeWidth="1.3" />
    </svg>
  );
}

// A csapat DnD karakterlapként (minden szöveg, név, osztály, szerep és idézet változatlan)
const CSAPAT = [
  {
    nev: 'Zalán',
    emblem: 'paladin',
    accent: '#3b82f6',
    accentSoft: 'rgba(59, 130, 246, 0.14)',
    accentGlow: 'rgba(59, 130, 246, 0.28)',
    hu: { osztaly: 'Paladin', feladat: 'Backend és szerver', mondas: 'Kódból aranyat csinálok. Néha fordítva.' },
    en: { osztaly: 'Paladin', feladat: 'Backend & server', mondas: 'I turn code into gold. Sometimes the other way round.' },
  },
  {
    nev: 'Boti',
    emblem: 'druid',
    accent: '#ec4899',
    accentSoft: 'rgba(236, 72, 153, 0.14)',
    accentGlow: 'rgba(236, 72, 153, 0.28)',
    hu: { osztaly: 'Druida', feladat: 'Backend és adatbázis', mondas: 'Az adatbázis is csak egy erdő. Én ismerem az ösvényeket.' },
    en: { osztaly: 'Druid', feladat: 'Backend & database', mondas: 'A database is just another forest. I know the paths.' },
  },
  {
    nev: 'Hanna',
    emblem: 'ranger',
    accent: '#14b8a6',
    accentSoft: 'rgba(20, 184, 166, 0.14)',
    accentGlow: 'rgba(20, 184, 166, 0.28)',
    hu: { osztaly: 'Íjász', feladat: 'Tervezés és tesztelés', mondas: 'Előbb kipróbálom, aztán dicsérem.' },
    en: { osztaly: 'Ranger', feladat: 'Design & testing', mondas: 'I test it first, then I praise it.' },
  },
  {
    nev: 'Ricsi',
    emblem: 'mage',
    accent: '#f59e0b',
    accentSoft: 'rgba(245, 158, 11, 0.15)',
    accentGlow: 'rgba(245, 158, 11, 0.28)',
    hu: { osztaly: 'Mágus', feladat: 'Oldalak és tartalom', mondas: 'Nem varázslat, csak CSS. Bár néha nincs nagy különbség' },
    en: { osztaly: 'Mage', feladat: 'Pages & content', mondas: 'It is not magic, just CSS. Though sometimes there is little difference' },
  },
];

const GYIK = {
  hu: [
    { kerdes: 'Meddig tart a szállítás?', valasz: 'A sárkányposta két-három napon belül kézbesít. Viharban egy kicsit tovább.' },
    { kerdes: 'Visszaküldhetem az italt, ha nem vált be?', valasz: 'Bontatlan üveget tizennégy napon belül visszaveszünk. Megivott italt sajnos nem.' },
    { kerdes: 'Hogyan érem el az alkimistákat?', valasz: 'Írj nekünk az alábbi űrlapon vagy a megadott címen, és a varázsmadarunk hamar válaszol.' }
  ],
  en: [
    { kerdes: 'How long does delivery take?', valasz: 'Dragon post delivers within two to three days. A little longer in a storm.' },
    { kerdes: 'Can I return a potion that did not work?', valasz: 'We take back unopened bottles within fourteen days. Sadly not the ones you drank.' },
    { kerdes: 'How do I reach the alchemists?', valasz: 'Write to us using the form or the address below, and our magic bird will reply soon.' }
  ],
};

// Belépési animáció variánsok
const fadeUpVariant = {
  hidden: { opacity: 0, y: 24 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.55,
      delay,
      ease: [0.22, 1, 0.36, 1],
    },
  }),
};

function Contact() {
  const { t, lang } = useThemeLang();
  const nyelv = lang === 'en' ? 'en' : 'hu';

  // Nyitott GYIK elem indexe (alapból az első nyitva, vagy szabadon nyitható/zárható)
  const [openFaq, setOpenFaq] = useState(0);

  const toggleFaq = (idx) => {
    setOpenFaq((prev) => (prev === idx ? null : idx));
  };

  // Üzenetküldő űrlap állapota: mezők, küldés folyamatban, hiba és sikeres küldés
  const [urlap, setUrlap] = useState(URES_URLAP);
  const [kuldes, setKuldes] = useState(false);
  const [hiba, setHiba] = useState('');
  const [elkuldve, setElkuldve] = useState(false);

  const mezoValtozas = (e) => {
    const { name, value } = e.target;
    setUrlap((elozo) => ({ ...elozo, [name]: value }));
    if (hiba) setHiba('');
    if (elkuldve) setElkuldve(false);
  };

  const urlapKuldes = async (e) => {
    e.preventDefault();
    if (!urlap.nev.trim() || !urlap.email.trim() || urlap.uzenet.trim().length < 10) {
      setHiba(t('contact.errFields'));
      return;
    }

    setKuldes(true);
    setHiba('');
    try {
      const res = await fetch(`${API_BASE_URL}/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(urlap),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || t('contact.errSend'));
      setUrlap(URES_URLAP);
      setElkuldve(true);
    } catch (err) {
      setHiba(err.message || t('contact.errSend'));
    } finally {
      setKuldes(false);
    }
  };

  return (
    <div className="contact-page">
      {/* Oldal fejléce finom beúszó animációval */}
      <motion.header
        className="page-intro contact-hero"
        variants={fadeUpVariant}
        initial="hidden"
        animate="visible"
        custom={0}
      >
        <span className="contact-eyebrow">
          <Sparkles size={13} /> Potion Point Guild
        </span>
        <h1>{t('contact.title')}</h1>
        <p>{t('contact.intro')}</p>
      </motion.header>

      {/* 1. Csapat karakterlapok (4 üveghatású céhkártya lebegő RPG emblémával és színes aurával) */}
      <section className="contact-party" aria-label={t('contact.team')}>
        {CSAPAT.map((tag, index) => (
          <motion.article
            key={tag.nev}
            className="character-sheet backdrop-blur-xl"
            style={{
              '--card-accent': tag.accent,
              '--card-accent-soft': tag.accentSoft,
              '--card-accent-glow': tag.accentGlow,
            }}
            variants={fadeUpVariant}
            initial="hidden"
            animate="visible"
            custom={0.08 + index * 0.08}
            whileHover={{ y: -7 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Hoverkor előtűnő lágy radiális fény */}
            <div className="character-glow" aria-hidden="true" />

            {/* Folyamatosan lebegő RPG osztály embléma */}
            <motion.div
              className="character-emblem-wrap"
              animate={{ y: [0, -6, 0] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: index * 0.35,
              }}
            >
              <ClassEmblem type={tag.emblem} />
            </motion.div>

            <div className="character-head">
              <h2>{tag.nev}</h2>
            </div>

            {/* Osztály és szerepkör letisztult kapszula jelvényeken */}
            <div className="character-badges">
              <span className="character-class">{tag[nyelv].osztaly}</span>
              <span className="character-role">{tag[nyelv].feladat}</span>
            </div>

            <blockquote>„{tag[nyelv].mondas}”</blockquote>
          </motion.article>
        ))}
      </section>

      {/* 2. Alsó kétoszlopos elrendezés: Elérhetőségek + GYIK balra, Üzenetküldő űrlap jobbra */}
      <div className="contact-columns">
        {/* Bal oszlop: Elérhetőségek és GYIK */}
        <motion.section
          className="contact-info"
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0.38}
        >
          <div className="contact-reach-card backdrop-blur-xl">
            <h2>{t('contact.reach')}</h2>
            <ul className="contact-list">
              <li>
                <span className="contact-icon-badge" aria-hidden="true">
                  <Mail size={18} />
                </span>
                <div className="contact-item-body">
                  <a href="mailto:info.potionpoint@gmail.com">info.potionpoint@gmail.com</a>
                </div>
              </li>
              <li>
                <span className="contact-icon-badge" aria-hidden="true">
                  <MapPin size={18} />
                </span>
                <div className="contact-item-body">
                  <span>{t('contact.address')}</span>
                </div>
              </li>
              <li>
                <span className="contact-icon-badge" aria-hidden="true">
                  <Clock size={18} />
                </span>
                <div className="contact-item-body">
                  <span>{t('contact.hours')}</span>
                </div>
              </li>
            </ul>
          </div>

          <div className="contact-faq-section">
            <h2>{t('contact.faq')}</h2>
            <div className="contact-faq">
              {GYIK[nyelv].map((elem, idx) => {
                const isOpen = openFaq === idx;
                return (
                  <div
                    key={elem.kerdes}
                    className={`faq-accordion-item backdrop-blur-xl ${isOpen ? 'is-open' : ''}`}
                  >
                    <button
                      type="button"
                      className="faq-summary-btn"
                      onClick={() => toggleFaq(idx)}
                      aria-expanded={isOpen}
                    >
                      <span>{elem.kerdes}</span>
                      <motion.span
                        className="faq-chevron-wrap"
                        animate={{ rotate: isOpen ? 180 : 0 }}
                        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                      >
                        <ChevronDown size={18} />
                      </motion.span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="content"
                          className="faq-content-motion"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                        >
                          <p className="faq-answer-text">{elem.valasz}</p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.section>

        {/* Jobb oszlop: Üzenet a varázsmadárnak */}
        <motion.section
          className="contact-form-box backdrop-blur-xl"
          variants={fadeUpVariant}
          initial="hidden"
          animate="visible"
          custom={0.46}
        >
          <div className="contact-form-header">
            <motion.div
              className="magic-bird-badge"
              animate={{ y: [0, -5, 0], rotate: [0, 3, -2, 0] }}
              transition={{ duration: 3.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <MagicBirdIcon />
            </motion.div>
            <div>
              <h2>{t('contact.formTitle')}</h2>
            </div>
          </div>

          <form onSubmit={urlapKuldes} noValidate>
            <label>
              <span>{t('contact.formName')}</span>
              <input
                type="text"
                name="nev"
                autoComplete="name"
                maxLength={100}
                required
                value={urlap.nev}
                onChange={mezoValtozas}
                placeholder={t('contact.formNamePh')}
              />
            </label>
            <label>
              <span>{t('contact.formEmail')}</span>
              <input
                type="email"
                name="email"
                autoComplete="email"
                maxLength={150}
                required
                value={urlap.email}
                onChange={mezoValtozas}
                placeholder="pelda@email.hu"
              />
            </label>
            <label>
              <span>{t('contact.formMessage')}</span>
              <textarea
                rows="5"
                name="uzenet"
                maxLength={5000}
                required
                value={urlap.uzenet}
                onChange={mezoValtozas}
                placeholder={t('contact.formMessagePh')}
              ></textarea>
            </label>

            {hiba && (
              <div className="contact-form-banner contact-form-error" role="alert">
                {natEgy(hiba, lang)}
              </div>
            )}
            {elkuldve && (
              <div className="contact-form-banner contact-form-success" role="status">
                {t('contact.formSuccess')}
              </div>
            )}

            <button type="submit" className="btn-primary contact-submit-btn" disabled={kuldes}>
              <Send size={16} />
              <span>{kuldes ? t('contact.formSending') : t('contact.formSend')}</span>
            </button>
            <p className="contact-form-note">{t('contact.formNote')}</p>
          </form>
        </motion.section>
      </div>
    </div>
  );
}

export default Contact;
