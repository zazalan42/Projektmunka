import React from 'react';
import { Mail, MapPin, Clock } from 'lucide-react';
import './Contact.css';

// A csapat DnD karakterlapként (kitalált osztályok és mondások)
const CSAPAT = [
  { nev: 'Zalán', osztaly: 'Arch-Mágus', szint: 7, feladat: 'Frontend és alkímia', mondas: 'Ha nem fordul le elsőre, az nem hiba, az egy rejtett képesség.' },
  { nev: 'Boti', osztaly: 'Kovácsmester', szint: 7, feladat: 'Backend és adatbázis', mondas: 'Minden lekérdezést háromszor megverek, mielőtt elhiszem.' },
  { nev: 'Hanna', osztaly: 'Utazó Gyógyító', szint: 7, feladat: 'Tervezés és tesztelés', mondas: 'Előbb kipróbálom, aztán dicsérem.' },
  { nev: 'Ricsi', osztaly: 'Fogadós', szint: 7, feladat: 'Oldalak és tartalom', mondas: 'A jó oldalhoz mindig jár egy korsó történet.' }
];

const GYIK = [
  { kerdes: 'Meddig tart a szállítás?', valasz: 'A sárkányposta két-három napon belül kézbesít. Viharban egy kicsit tovább.' },
  { kerdes: 'Visszaküldhetem az italt, ha nem vált be?', valasz: 'Bontatlan üveget tizennégy napon belül visszaveszünk. Megivott italt sajnos nem.' },
  { kerdes: 'Hogyan érem el az alkimistákat?', valasz: 'Írj nekünk az alábbi űrlapon vagy a megadott címen, és a varázsmadarunk hamar válaszol.' }
];

function Contact() {
  return (
    <div className="contact-page">
      <header className="page-intro">
        <h1>Kapcsolat</h1>
        <p>Kérdésed van egy italról, vagy csak mesélnél egy kalandról? Itt megtalálsz minket.</p>
      </header>

      {/* Csapat karakterlapok */}
      <section className="contact-party" aria-label="A csapat">
        {CSAPAT.map(tag => (
          <article key={tag.nev} className="character-sheet">
            <div className="character-head">
              <h2>{tag.nev}</h2>
              <span className="character-level">{tag.szint}. szint</span>
            </div>
            <p className="character-class">{tag.osztaly}</p>
            <p className="character-role">{tag.feladat}</p>
            <blockquote>„{tag.mondas}”</blockquote>
          </article>
        ))}
      </section>

      <div className="contact-columns">
        {/* Elérhetőségek és GYIK */}
        <section className="contact-info">
          <h2>Elérhetőségek</h2>
          <ul className="contact-list">
            <li><Mail size={18} /> <a href="mailto:potionpoint.info@gmail.com">potionpoint.info@gmail.com</a></li>
            <li><MapPin size={18} /> Varázslótorony, 7. emelet, Alkimista utca 1.</li>
            <li><Clock size={18} /> Nyitva: hétfőtől péntekig, napkeltétől napnyugtáig</li>
          </ul>

          <h2>Gyakori kérdések</h2>
          <div className="contact-faq">
            {GYIK.map(elem => (
              <details key={elem.kerdes}>
                <summary>{elem.kerdes}</summary>
                <p>{elem.valasz}</p>
              </details>
            ))}
          </div>
        </section>

        {/* Üzenetküldő űrlap: egyelőre csak látványelem */}
        <section className="contact-form-box">
          <h2>Üzenet a varázsmadárnak</h2>
          <form onSubmit={(e) => e.preventDefault()}>
            <label>
              Neved
              <input type="text" placeholder="Pl. Elf Lilla" />
            </label>
            <label>
              Email címed
              <input type="email" placeholder="pelda@email.hu" />
            </label>
            <label>
              Üzeneted
              <textarea rows="5" placeholder="Írd ide, miben segíthetünk"></textarea>
            </label>
            <button type="submit" className="btn-primary" disabled>Küldés (hamarosan)</button>
            <p className="contact-form-note">Az űrlap még nem küld üzenetet, hamarosan működni fog.</p>
          </form>
        </section>
      </div>
    </div>
  );
}

export default Contact;
