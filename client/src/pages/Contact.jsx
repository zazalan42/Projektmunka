import React from 'react';
import { Mail, MapPin, Clock } from 'lucide-react';
import { useThemeLang } from '../context/ThemeLangContext';
import './Contact.css';

// A csapat DnD karakterlapként (kitalált osztályok és mondások), magyarul és angolul
const CSAPAT = [
  {
    nev: 'Zalán',
    hu: { osztaly: 'Paladin', feladat: 'Backend és szerver', mondas: 'Kódból aranyat csinálok. Néha fordítva.' },
    en: { osztaly: 'Paladin', feladat: 'Backend & server', mondas: 'I turn code into gold. Sometimes the other way round.' },
  },
  {
    nev: 'Boti',
    hu: { osztaly: 'Druida', feladat: 'Backend és adatbázis', mondas: 'Az adatbázis is csak egy erdő. Én ismerem az ösvényeket.' },
    en: { osztaly: 'Druid', feladat: 'Backend & database', mondas: 'A database is just another forest. I know the paths.' },
  },
  {
    nev: 'Hanna',
    hu: { osztaly: 'Íjász', feladat: 'Tervezés és tesztelés', mondas: 'Előbb kipróbálom, aztán dicsérem.' },
    en: { osztaly: 'Ranger', feladat: 'Design & testing', mondas: 'I test it first, then I praise it.' },
  },
  {
    nev: 'Ricsi',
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

function Contact() {
  const { t, lang } = useThemeLang();
  const nyelv = lang === 'en' ? 'en' : 'hu';

  return (
    <div className="contact-page">
      <header className="page-intro">
        <h1>{t('contact.title')}</h1>
        <p>{t('contact.intro')}</p>
      </header>

      {/* Csapat karakterlapok */}
      <section className="contact-party" aria-label={t('contact.team')}>
        {CSAPAT.map(tag => (
          <article key={tag.nev} className="character-sheet">
            <div className="character-head">
              <h2>{tag.nev}</h2>
            </div>
            <p className="character-class">{tag[nyelv].osztaly}</p>
            <p className="character-role">{tag[nyelv].feladat}</p>
            <blockquote>„{tag[nyelv].mondas}”</blockquote>
          </article>
        ))}
      </section>

      <div className="contact-columns">
        {/* Elérhetőségek és GYIK */}
        <section className="contact-info">
          <h2>{t('contact.reach')}</h2>
          <ul className="contact-list">
            <li><Mail size={18} aria-hidden="true" /> <a href="mailto:potionpoint.info@gmail.com">potionpoint.info@gmail.com</a></li>
            <li><MapPin size={18} aria-hidden="true" /> {t('contact.address')}</li>
            <li><Clock size={18} aria-hidden="true" /> {t('contact.hours')}</li>
          </ul>

          <h2>{t('contact.faq')}</h2>
          <div className="contact-faq">
            {GYIK[nyelv].map(elem => (
              <details key={elem.kerdes}>
                <summary>{elem.kerdes}</summary>
                <p>{elem.valasz}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Üzenetküldő űrlap: egyelőre csak látványelem */}
        <section className="contact-form-box">
          <h2>{t('contact.formTitle')}</h2>
          <form onSubmit={(e) => e.preventDefault()}>
            <label>
              {t('contact.formName')}
              <input type="text" autoComplete="name" placeholder={t('contact.formNamePh')} />
            </label>
            <label>
              {t('contact.formEmail')}
              <input type="email" autoComplete="email" placeholder="pelda@email.hu" />
            </label>
            <label>
              {t('contact.formMessage')}
              <textarea rows="5" placeholder={t('contact.formMessagePh')}></textarea>
            </label>
            <button type="submit" className="btn-primary" disabled>{t('contact.formSend')}</button>
            <p className="contact-form-note">{t('contact.formNote')}</p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Contact;
