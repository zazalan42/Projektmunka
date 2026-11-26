import React, { useState, useContext, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, User, Phone, Eye, EyeOff, ArrowRight, Sparkles, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useThemeLang } from '../context/ThemeLangContext';
import BlackCat from '../components/BlackCat';
import './AuthPage.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Interaktív Bejelentkezés és Regisztráció kártya (Apple / Nike letisztult üveghatás + animált fekete macska)
 * initialMode: 'login' | 'register'
 * isModal / onClose: felugró ablakként jelenik meg a jobb felső profil ikonra kattintva
 */
function AuthPage({ initialMode = 'login', isModal = false, onClose }) {
  const { login, register } = useContext(AuthContext);
  const { t } = useThemeLang();
  const navigate = useNavigate();
  const location = useLocation();

  // Az útvonal vagy a kapott initialMode alapján eldöntjük, melyik fül legyen aktív
  const routeMode =
    !isModal && (location.pathname.includes('regisztr') || location.pathname.includes('register'))
      ? 'register'
      : initialMode;

  const [mode, setMode] = useState(routeMode);
  const [catState, setCatState] = useState('idle'); // 'idle' | 'sad' | 'happy'
  const [activeField, setActiveField] = useState(null);
  const [look, setLook] = useState({ x: 0, y: 0.25 });

  // Űrlap mezők
  const [nev, setNev] = useState('');
  const [email, setEmail] = useState('');
  const [jelszo, setJelszo] = useState('');
  const [telefon, setTelefon] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Visszajelzések és animációk
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);

  const catContainerRef = useRef(null);
  const redirectTimerRef = useRef(null);

  useEffect(() => {
    setMode(
      !isModal && (location.pathname.includes('regisztr') || location.pathname.includes('register'))
        ? 'register'
        : initialMode
    );
  }, [initialMode, location.pathname, isModal]);

  useEffect(() => {
    return () => clearTimeout(redirectTimerRef.current);
  }, []);

  // Kurzor követése: a macska a kurzor felé néz, ha épp nincs aktív szövegmező
  const handleMouseMove = (e) => {
    if (activeField || !catContainerRef.current) return;
    const rect = catContainerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height * 0.55;
    const nx = Math.max(-1, Math.min(1, (e.clientX - centerX) / 260));
    const ny = Math.max(-1, Math.min(1, (e.clientY - centerY) / 220));
    setLook({ x: nx, y: ny });
  };

  // Gépelés közben a macska tekintete követi a szöveg hosszát
  const updateGazeForInput = (fieldName, value = '') => {
    const progress = Math.min(1, value.length / 24);
    const gazeX = -0.45 + progress * 0.9;
    const gazeY = fieldName === 'jelszo' ? 0.65 : 0.55;
    setLook({ x: gazeX, y: gazeY });
  };

  const handleFieldFocus = (fieldName, currentVal = '') => {
    setActiveField(fieldName);
    updateGazeForInput(fieldName, currentVal);
  };

  const handleFieldBlur = () => {
    setActiveField(null);
    setLook({ x: 0, y: 0.2 });
  };

  // Amikor a felhasználó javítani kezdi a hibás mezőt, a cica megnyugszik ('idle')
  const handleInputChange = (setter, fieldName) => (e) => {
    const val = e.target.value;
    setter(val);
    updateGazeForInput(fieldName, val);
    if (catState === 'sad') {
      setCatState('idle');
    }
    if (error) setError('');
    if (fieldErrors[fieldName]) {
      setFieldErrors((prev) => ({ ...prev, [fieldName]: '' }));
    }
  };

  // Váltás a Belépés és Regisztráció fülek között
  const switchMode = (targetMode) => {
    if (targetMode === mode) return;
    clearTimeout(redirectTimerRef.current);
    setMode(targetMode);
    setError('');
    setFieldErrors({});
    setSuccessMsg('');
    setCatState('idle');
    setLook({ x: 0, y: 0.3 });

    if (!isModal) {
      const targetPath = targetMode === 'register' ? '/regisztracio' : '/bejelentkezes';
      if (location.pathname !== targetPath) {
        navigate(targetPath, { replace: true });
      }
    }
  };

  // Hiba kiváltása -> Szomorú cica állapot + kártya rázás
  const triggerSadError = (mainMessage, specificFields = {}) => {
    setError(mainMessage);
    setFieldErrors(specificFields);
    setSuccessMsg('');
    setCatState('sad');
    setShakeKey((k) => k + 1);
  };

  // Űrlap ellenőrzése beküldés előtt
  const validateForm = () => {
    const errs = {};

    if (mode === 'register') {
      if (!nev.trim() || nev.trim().length < 2) {
        errs.nev = t('auth.errName');
      }
    }

    if (!email.trim()) {
      errs.email = t('auth.errEmailReq');
    } else if (!EMAIL_REGEX.test(email.trim())) {
      errs.email = t('auth.errEmailInvalid');
    }

    if (!jelszo) {
      errs.jelszo = t('auth.errPassReq');
    } else if (jelszo.length < 6) {
      errs.jelszo = t('auth.errPassShort');
    }

    if (Object.keys(errs).length > 0) {
      const firstMsg = Object.values(errs)[0];
      triggerSadError(firstMsg, errs);
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;

    setError('');
    setFieldErrors({});
    setSuccessMsg('');

    if (!validateForm()) return;

    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, jelszo);
        setCatState('happy');
        setSuccessMsg(t('auth.successLogin'));
        redirectTimerRef.current = setTimeout(() => {
          if (isModal && onClose) onClose();
          else navigate('/');
        }, 1650);
      } else {
        await register(nev, email, jelszo, telefon);
        try {
          await login(email, jelszo);
        } catch (_) {}
        setCatState('happy');
        setSuccessMsg(t('auth.successRegister'));
        redirectTimerRef.current = setTimeout(() => {
          if (isModal && onClose) onClose();
          else navigate('/');
        }, 1750);
      }
    } catch (err) {
      triggerSadError(err.message || t('auth.errDemo'));
    } finally {
      setSubmitting(false);
    }
  };

  // Kattintás a cicára: vidám dorombolás alapállapotban
  const handleCatClick = () => {
    if (catState === 'happy') {
      setCatState('idle');
    } else {
      setCatState('happy');
      clearTimeout(redirectTimerRef.current);
      redirectTimerRef.current = setTimeout(() => setCatState('idle'), 2200);
    }
  };

  // Gyors tesztadatok betöltése egy kattintással
  const fillDemoAccount = () => {
    setMode('login');
    setEmail('bela@kalandozok.hu');
    setJelszo('titok123');
    setError('');
    setFieldErrors({});
    setSuccessMsg('');
    setCatState('idle');
    setLook({ x: 0, y: 0.45 });
  };

  const catSpeech =
    catState === 'sad'
      ? t('auth.catSpeechSad')
      : catState === 'happy'
        ? t('auth.catSpeechHappy')
        : activeField === 'jelszo'
          ? showPassword
            ? t('auth.catSpeechPeekOpen')
            : t('auth.catSpeechPeekClosed')
          : mode === 'login'
            ? t('auth.catSpeechIdleLogin')
            : t('auth.catSpeechIdleRegister');

  return (
    <div
      className={`auth-page-shell ${isModal ? 'auth-page-modal' : 'min-h-screen py-12 px-4'}`}
      onMouseMove={handleMouseMove}
    >
      {/* Háttér elmosott fénygömbök a térhatásért (teljes oldalas módban) */}
      {!isModal && (
        <div className="auth-ambient-bg" aria-hidden="true">
          <span className="auth-orb auth-orb-purple" />
          <span className="auth-orb auth-orb-pink" />
          <span className="auth-orb auth-orb-mint" />
        </div>
      )}

      <div className="auth-center-column">
        {/* ── Fekete cica az üvegkártya felső peremén ── */}
        <div className="auth-cat-perch" ref={catContainerRef}>
          <div className={`cat-speech-pill state-${catState} transition-all duration-300 ease-in-out`} aria-live="polite">
            <span className="cat-speech-dot" />
            <span>{catSpeech}</span>
          </div>

          <BlackCat
            state={catState}
            lookX={look.x}
            lookY={look.y}
            isTypingPassword={activeField === 'jelszo'}
            onClick={handleCatClick}
          />
        </div>

        {/* ── Glassmorphism kártya ── */}
        <section
          key={shakeKey}
          className={`auth-glass-card backdrop-blur-xl bg-white/70 border border-white/80 rounded-3xl transition-all duration-300 ease-in-out ${
            catState === 'sad' && shakeKey > 0 ? 'is-shaking' : ''
          } ${catState === 'happy' ? 'is-celebrating' : ''} ${onClose ? 'has-close' : ''}`}
          aria-label={mode === 'login' ? t('auth.tabLogin') : t('auth.tabRegister')}
        >
          {onClose && (
            <button
              type="button"
              className="auth-modal-close"
              onClick={onClose}
              aria-label={t('nav.closeAria')}
            >
              <X size={18} />
            </button>
          )}

          {/* Segmented Control (Belépés / Regisztráció váltó) */}
          <div className="auth-segmented" role="tablist" aria-label={t('auth.modeAria')}>
            <div
              className="auth-segment-indicator"
              style={{ transform: mode === 'register' ? 'translateX(100%)' : 'translateX(0%)' }}
            />
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              className={`auth-segment-btn ${mode === 'login' ? 'active' : ''}`}
              onClick={() => switchMode('login')}
            >
              {t('auth.tabLogin')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'register'}
              className={`auth-segment-btn ${mode === 'register' ? 'active' : ''}`}
              onClick={() => switchMode('register')}
            >
              {t('auth.tabRegister')}
            </button>
          </div>

          {/* Címsor és rövid leírás */}
          <header className="auth-card-header">
            <h2 id={isModal ? 'auth-modal-title' : undefined} className="auth-title font-bold text-3xl tracking-tight">
              {mode === 'login' ? t('auth.titleLogin') : t('auth.titleRegister')}
            </h2>
            <p className="auth-subtitle">
              {mode === 'login' ? t('auth.subLogin') : t('auth.subRegister')}
            </p>
          </header>

          {/* Hiba vagy siker visszajelző sáv */}
          {error && (
            <div className="auth-banner auth-banner-error" role="alert">
              <AlertCircle size={18} className="auth-banner-icon" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="auth-banner auth-banner-success" role="status">
              <CheckCircle2 size={18} className="auth-banner-icon" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Űrlap */}
          <form onSubmit={handleSubmit} className="auth-clean-form" noValidate>
            {mode === 'register' && (
              <div className={`auth-field ${fieldErrors.nev ? 'has-error' : ''}`}>
                <label htmlFor="auth-nev">{t('auth.nameLabel')}</label>
                <div className="auth-input-wrap">
                  <User size={18} className="auth-field-icon" />
                  <input
                    id="auth-nev"
                    type="text"
                    placeholder={t('auth.namePlaceholder')}
                    value={nev}
                    autoComplete="name"
                    onFocus={() => handleFieldFocus('nev', nev)}
                    onBlur={handleFieldBlur}
                    onChange={handleInputChange(setNev, 'nev')}
                  />
                </div>
                {fieldErrors.nev && <span className="auth-field-hint">{fieldErrors.nev}</span>}
              </div>
            )}

            <div className={`auth-field ${fieldErrors.email ? 'has-error' : ''}`}>
              <label htmlFor="auth-email">{t('auth.emailLabel')}</label>
              <div className="auth-input-wrap">
                <Mail size={18} className="auth-field-icon" />
                <input
                  id="auth-email"
                  type="email"
                  placeholder={t('auth.emailPlaceholder')}
                  value={email}
                  autoComplete="email"
                  onFocus={() => handleFieldFocus('email', email)}
                  onBlur={handleFieldBlur}
                  onChange={handleInputChange(setEmail, 'email')}
                />
              </div>
              {fieldErrors.email && <span className="auth-field-hint">{fieldErrors.email}</span>}
            </div>

            <div className={`auth-field ${fieldErrors.jelszo ? 'has-error' : ''}`}>
              <div className="auth-label-row">
                <label htmlFor="auth-jelszo">{t('auth.passwordLabel')}</label>
                <span className="auth-label-meta">{t('auth.passwordMeta')}</span>
              </div>
              <div className="auth-input-wrap">
                <Lock size={18} className="auth-field-icon" />
                <input
                  id="auth-jelszo"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={jelszo}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  onFocus={() => handleFieldFocus('jelszo', jelszo)}
                  onBlur={handleFieldBlur}
                  onChange={handleInputChange(setJelszo, 'jelszo')}
                />
                <button
                  type="button"
                  className="auth-eye-btn"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>
              {fieldErrors.jelszo && <span className="auth-field-hint">{fieldErrors.jelszo}</span>}
            </div>

            {mode === 'register' && (
              <div className="auth-field">
                <div className="auth-label-row">
                  <label htmlFor="auth-telefon">{t('auth.phoneLabel')}</label>
                  <span className="auth-label-meta">{t('auth.optional')}</span>
                </div>
                <div className="auth-input-wrap">
                  <Phone size={18} className="auth-field-icon" />
                  <input
                    id="auth-telefon"
                    type="tel"
                    placeholder="+36 30 123 4567"
                    value={telefon}
                    autoComplete="tel"
                    onFocus={() => handleFieldFocus('telefon', telefon)}
                    onBlur={handleFieldBlur}
                    onChange={handleInputChange(setTelefon, 'telefon')}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              className="auth-submit-cta transition-all duration-300 ease-in-out"
              disabled={submitting || catState === 'happy'}
            >
              <span>
                {submitting
                  ? t('auth.submitting')
                  : catState === 'happy'
                    ? t('auth.successBtn')
                    : mode === 'login'
                      ? t('auth.submitLogin')
                      : t('auth.submitRegister')}
              </span>
              <ArrowRight size={18} className="auth-cta-arrow" />
            </button>
          </form>

          {/* Alsó váltó és tesztfiók segédlet */}
          <footer className="auth-card-footer">
            <p className="auth-switch-prompt">
              {mode === 'login' ? t('auth.noAccount') : t('auth.hasAccount')}{' '}
              <button
                type="button"
                className="auth-inline-link"
                onClick={() => switchMode(mode === 'login' ? 'register' : 'login')}
              >
                {mode === 'login' ? t('auth.registerHere') : t('auth.loginHere')}
              </button>
            </p>

            {/* Interaktív segédsáv: demófiók és cica-állapot kipróbálás */}
            <div className="auth-helper-bar">
              <button type="button" className="auth-chip" onClick={fillDemoAccount} title="bela@kalandozok.hu / titok123">
                <Sparkles size={13} /> {t('auth.demoFill')}
              </button>

              <div className="auth-mood-pills" role="group" aria-label={t('auth.moodAria')}>
                <button
                  type="button"
                  className={`auth-mood-btn ${catState === 'idle' ? 'is-active' : ''}`}
                  onClick={() => { setCatState('idle'); setError(''); setSuccessMsg(''); }}
                >
                  {t('auth.moodIdle')}
                </button>
                <button
                  type="button"
                  className={`auth-mood-btn ${catState === 'sad' ? 'is-active' : ''}`}
                  onClick={() => triggerSadError(t('auth.errDemo'))}
                >
                  {t('auth.moodSad')}
                </button>
                <button
                  type="button"
                  className={`auth-mood-btn ${catState === 'happy' ? 'is-active' : ''}`}
                  onClick={() => { setCatState('happy'); setError(''); setSuccessMsg(t('auth.successDemo')); }}
                >
                  {t('auth.moodHappy')}
                </button>
              </div>
            </div>
          </footer>
        </section>
      </div>
    </div>
  );
}

export default AuthPage;
