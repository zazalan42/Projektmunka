import React, { createContext, useState, useEffect, useContext } from 'react';

export const ThemeLangContext = createContext();

// Fordítási szótár (Magyar / Angol)
const TRANSLATIONS = {
  hu: {
    // Navbar & Menu
    'nav.products': 'Termékek',
    'nav.blog': 'Blog',
    'nav.builder': 'Főzetkeverő',
    'nav.contact': 'Kapcsolat',
    'nav.home': 'Főoldal',
    'nav.searchPlaceholder': 'Keresés a termékek között',
    'nav.searchAria': 'Keresés a termékek között',
    'nav.profileAria': 'Profil és belépés',
    'nav.cartAria': 'Kosár',
    'nav.menuAria': 'Menü megnyitása',
    'nav.closeAria': 'Bezárás',
    'nav.themeToDark': 'Váltás sötét módra',
    'nav.themeToLight': 'Váltás világos módra',
    'nav.langSwitch': 'Nyelv váltása (EN / HU)',

    // Home
    'home.heroTitle': 'Készülj fel a következő bossfightra.',
    'home.heroSub': 'Gyógyitalok, elixírek és olajok kalandoroknak. Az alkimista üstjéből egyenesen a kunyhód elé visszük.',
    'home.heroCta': 'Vásárlás',
    'home.featuredTitle': 'Kiemelt termékek',
    'home.viewAll': 'Összes termék',
    'home.guaranteeTitle': 'Garanciánk kalandoroknak',
    'home.guaranteeText': 'Minden nálunk vásárolt poti 100%-ig természetes trollkönnyből és holdfényvirágból készül. Ha a főzet mégsem mentené meg az életed egy sárkányharc során, örököseid visszakapják az árát.',

    // Shop & ProductCard
    'shop.allProducts': 'Összes termék',
    'shop.categories': 'Kategóriák',
    'shop.onlyInStock': 'Csak raktáron lévők',
    'shop.sortBy': 'Rendezés',
    'shop.sortName': 'Név szerint',
    'shop.sortPriceAsc': 'Ár: növekvő',
    'shop.sortPriceDesc': 'Ár: csökkenő',
    'shop.productCount': 'termék',
    'shop.emptyTitle': 'Nincs a szűrőknek megfelelő termék.',
    'shop.viewAllProducts': 'Összes termék megtekintése',
    'card.defaultCategory': 'Főzet',
    'card.addToCart': 'Kosárba',
    'card.added': 'Kosárba téve',
    'card.outOfStock': 'Elfogyott',

    // Custom Potion Builder
    'builder.eyebrow': 'Új funkció',
    'builder.title': 'Keverd ki a saját főzeted',
    'builder.subtitle': 'Válassz három hozzávalót a polcokról, dobd az üstbe, és nevezd el az alkotásod.',
    'builder.statusEmpty': 'Húzz három hozzávalót az üstbe',
    'builder.statusFull': 'Az üst készen áll, a főzet összeáll…',
    'builder.statusRemaining': 'hozzávaló kell még',
    'builder.expectedPrice': 'Várható ár:',
    'builder.restart': 'Újrakezdés',
    'builder.completeTitle': 'A főzeted elkészült',
    'builder.inCartTitle': 'A főzeted a kosárban van',
    'builder.nameLabel': 'A főzet neve',
    'builder.namePlaceholder': 'pl. Éjféli Ragyogás',
    'builder.nameSuggest': 'Névjavaslat kérése',
    'builder.brewBtn': 'Megfőzöm és kosárba teszem',
    'builder.brewing': 'Főzés…',
    'builder.brewAnother': 'Másik főzet keverése',
    'builder.openCart': 'Kosár megnyitása',

    // Auth Modal (Login / Register)
    'auth.tabLogin': 'Bejelentkezés',
    'auth.tabRegister': 'Regisztráció',
    'auth.titleLogin': 'Üdv újra a műhelyben.',
    'auth.titleRegister': 'Új alkimista fiók.',
    'auth.subLogin': 'Jelentkezz be a főzeteidhez és a mentett rendeléseidhez.',
    'auth.subRegister': 'Add meg az adataidat, és máris keverheted a saját bájitalaidat.',
    'auth.nameLabel': 'Teljes név vagy kalandornév',
    'auth.namePlaceholder': 'pl. Kalandor Zalán',
    'auth.emailLabel': 'E-mail cím',
    'auth.emailPlaceholder': 'nev@potionpoint.hu',
    'auth.passwordLabel': 'Jelszó',
    'auth.passwordMeta': 'Min. 6 karakter',
    'auth.phoneLabel': 'Telefonszám',
    'auth.optional': 'Opcionális',
    'auth.submitLogin': 'Bejelentkezés',
    'auth.submitRegister': 'Fiók létrehozása',
    'auth.submitting': 'Varázslat folyamatban…',
    'auth.successBtn': 'Sikeres hitelesítés ✨',
    'auth.noAccount': 'Még nincs fiókod?',
    'auth.hasAccount': 'Már van fiókod?',
    'auth.registerHere': 'Regisztrálj itt',
    'auth.loginHere': 'Jelentkezz be',
    'auth.demoFill': 'Tesztfiók kitöltése',
    'auth.moodIdle': 'Figyel',
    'auth.moodSad': 'Szomorú',
    'auth.moodHappy': 'Boldog',
    'auth.catSpeechIdleLogin': 'Üdv újra! Írd be a belépési adataid.',
    'auth.catSpeechIdleRegister': 'Készítsünk neked egy új alkimista fiókot!',
    'auth.catSpeechPeekOpen': 'Hű, micsoda titkos varázsige!',
    'auth.catSpeechPeekClosed': 'Pszt… becsukom fél szemem!',
    'auth.catSpeechSad': 'Miau… valami nem stimmel az adatokkal.',
    'auth.catSpeechHappy': 'Doromb! Sikeres varázslat! ✨',
    'auth.errName': 'Kérlek add meg a neved (legalább 2 karakter).',
    'auth.errEmailReq': 'Az e-mail cím megadása kötelező.',
    'auth.errEmailInvalid': 'Kérlek adj meg egy érvényes e-mail címet.',
    'auth.errPassReq': 'A jelszó megadása kötelező.',
    'auth.errPassShort': 'A jelszónak legalább 6 karakter hosszúnak kell lennie.',
    'auth.errDemo': 'Hoppá! Hibás jelszó vagy hiányzó adat.',
    'auth.successLogin': 'Sikeres belépés! Üdv újra a Potion Point műhelyében.',
    'auth.successRegister': 'Sikeres regisztráció! A varázsfiókod elkészült.',
    'auth.successDemo': 'Hurrá! A cica örül a sikernek!',

    // Profile & Cart & Search & Footer
    'profile.greeting': 'Szia',
    'profile.adminBadge': 'Alkimista Mester (Admin)',
    'profile.data': 'Profil adatok',
    'profile.orders': 'Rendelések',
    'profile.reviews': 'Értékelések',
    'profile.admin': 'Adminisztráció',
    'profile.logout': 'Kijelentkezés',
    'cart.title': 'Kosár tartalma:',
    'cart.total': 'Végösszeg:',
    'cart.checkout': 'Tovább a rendeléshez',
    'search.placeholder': 'Írd ide mit szeretnél (pl. gyógyító, mana, tűz)...',
    'search.searching': 'Főzetek kutatása a könyvtárban...',
    'search.empty': 'Nem található ilyen varázsital vagy feljegyzés.',
    'footer.about': 'Gyógyitalok, manaitalok, elixírek és olajok kalandoroknak. Az alkimista üstjéből egyenesen a kunyhód elé visszük.',
    'footer.explore': 'Felfedezés',
    'footer.account': 'Fiók',
    'footer.myOrders': 'Rendeléseim',
    'footer.admin': 'Alkimista pult (admin)',
    'footer.project': 'Projekt',
    'footer.projectInfo': 'Egyetemi féléves feladat · Csapat: Zalán, Boti, Hanna, Ricsi',
    'footer.rights': '© 2026 Potion Point. Minden jog fenntartva a varázslók tanácsa által.',
  },
  en: {
    // Navbar & Menu
    'nav.products': 'Products',
    'nav.blog': 'Journal',
    'nav.builder': 'Potion Builder',
    'nav.contact': 'Contact',
    'nav.home': 'Home',
    'nav.searchPlaceholder': 'Search potions & elixirs',
    'nav.searchAria': 'Search products',
    'nav.profileAria': 'Profile & Sign In',
    'nav.cartAria': 'Shopping Cart',
    'nav.menuAria': 'Open menu',
    'nav.closeAria': 'Close',
    'nav.themeToDark': 'Switch to dark mode',
    'nav.themeToLight': 'Switch to light mode',
    'nav.langSwitch': 'Switch language (EN / HU)',

    // Home
    'home.heroTitle': 'Gear up for your next boss fight.',
    'home.heroSub': 'Healing potions, elixirs, and enchanted oils for adventurers. Delivered straight from our cauldron to your doorstep.',
    'home.heroCta': 'Shop Potions',
    'home.featuredTitle': 'Featured Drops',
    'home.viewAll': 'All Products',
    'home.guaranteeTitle': 'Our Adventurer Guarantee',
    'home.guaranteeText': 'Every potion we brew is crafted from 100% pure troll tears and moonflower nectar. If a brew fails to save your life in a dragon encounter, your heirs get a full refund.',

    // Shop & ProductCard
    'shop.allProducts': 'All Products',
    'shop.categories': 'Categories',
    'shop.onlyInStock': 'In stock only',
    'shop.sortBy': 'Sort by',
    'shop.sortName': 'Name (A–Z)',
    'shop.sortPriceAsc': 'Price: Low to High',
    'shop.sortPriceDesc': 'Price: High to Low',
    'shop.productCount': 'products',
    'shop.emptyTitle': 'No potions match your filters.',
    'shop.viewAllProducts': 'View all products',
    'card.defaultCategory': 'Brew',
    'card.addToCart': 'Add to Cart',
    'card.added': 'Added',
    'card.outOfStock': 'Sold Out',

    // Custom Potion Builder
    'builder.eyebrow': 'Custom Alchemy',
    'builder.title': 'Brew Your Own Potion',
    'builder.subtitle': 'Drag three magical ingredients from the shelves into the cauldron, then name your creation.',
    'builder.statusEmpty': 'Drag three ingredients into the cauldron',
    'builder.statusFull': 'The cauldron is ready, distilling your potion…',
    'builder.statusRemaining': 'more needed',
    'builder.expectedPrice': 'Estimated price:',
    'builder.restart': 'Start over',
    'builder.completeTitle': 'Your Potion is Ready',
    'builder.inCartTitle': 'Added to Your Cart',
    'builder.nameLabel': 'Potion Name',
    'builder.namePlaceholder': 'e.g. Midnight Luminescence',
    'builder.nameSuggest': 'Suggest a name',
    'builder.brewBtn': 'Brew & Add to Cart',
    'builder.brewing': 'Brewing…',
    'builder.brewAnother': 'Brew another potion',
    'builder.openCart': 'Open Cart',

    // Auth Modal (Login / Register)
    'auth.tabLogin': 'Sign In',
    'auth.tabRegister': 'Register',
    'auth.titleLogin': 'Welcome back.',
    'auth.titleRegister': 'Create your account.',
    'auth.subLogin': 'Sign in to access your custom brews and saved orders.',
    'auth.subRegister': 'Enter your details below to start brewing custom potions.',
    'auth.nameLabel': 'Full name or adventurer alias',
    'auth.namePlaceholder': 'e.g. Aria Moonwhisper',
    'auth.emailLabel': 'Email address',
    'auth.emailPlaceholder': 'name@potionpoint.hu',
    'auth.passwordLabel': 'Password',
    'auth.passwordMeta': 'Min. 6 characters',
    'auth.phoneLabel': 'Phone number',
    'auth.optional': 'Optional',
    'auth.submitLogin': 'Sign In',
    'auth.submitRegister': 'Create Account',
    'auth.submitting': 'Casting spell…',
    'auth.successBtn': 'Authenticated ✨',
    'auth.noAccount': "Don't have an account?",
    'auth.hasAccount': 'Already have an account?',
    'auth.registerHere': 'Create one',
    'auth.loginHere': 'Sign in',
    'auth.demoFill': 'Fill demo account',
    'auth.moodIdle': 'Idle',
    'auth.moodSad': 'Sad',
    'auth.moodHappy': 'Happy',
    'auth.catSpeechIdleLogin': 'Welcome back! Enter your credentials below.',
    'auth.catSpeechIdleRegister': "Let's craft your new alchemist account!",
    'auth.catSpeechPeekOpen': 'Ooh, what a secret incantation!',
    'auth.catSpeechPeekClosed': 'Paws over eyes… no peeking!',
    'auth.catSpeechSad': 'Meow… something looks off with those details.',
    'auth.catSpeechHappy': 'Purr! Spell succeeded! ✨',
    'auth.errName': 'Please enter your name (at least 2 characters).',
    'auth.errEmailReq': 'Email address is required.',
    'auth.errEmailInvalid': 'Please enter a valid email address.',
    'auth.errPassReq': 'Password is required.',
    'auth.errPassShort': 'Password must be at least 6 characters long.',
    'auth.errDemo': 'Oops! Incorrect password or missing field.',
    'auth.successLogin': 'Signed in! Welcome back to Potion Point.',
    'auth.successRegister': 'Account created! Welcome to the apothecary.',
    'auth.successDemo': 'Yay! The familiar celebrates your success!',

    // Profile & Cart & Search & Footer
    'profile.greeting': 'Hi',
    'profile.adminBadge': 'Master Alchemist (Admin)',
    'profile.data': 'Profile Details',
    'profile.orders': 'My Orders',
    'profile.reviews': 'Reviews',
    'profile.admin': 'Administration',
    'profile.logout': 'Sign Out',
    'cart.title': 'Your Cart:',
    'cart.total': 'Total:',
    'cart.checkout': 'Proceed to Checkout',
    'search.placeholder': 'Search for potions, mana, fire...',
    'search.searching': 'Searching the grand archive...',
    'search.empty': 'No matching potions or articles found.',
    'footer.about': 'Healing potions, mana brews, elixirs, and oils for adventurers. Delivered straight from our cauldron to your door.',
    'footer.explore': 'Explore',
    'footer.account': 'Account',
    'footer.myOrders': 'My Orders',
    'footer.admin': 'Alchemist Desk (Admin)',
    'footer.project': 'Project',
    'footer.projectInfo': 'University Semester Project · Team: Zalán, Boti, Hanna, Ricsi',
    'footer.rights': '© 2026 Potion Point. All rights reserved by the Grand Council of Wizards.',
  },
};

const CATEGORY_EN = {
  'Varázsitalok': 'Potions',
  'Elixírek': 'Elixirs',
  'Olajak': 'Enchanted Oils',
  'Minden Egyéb': 'Everything Else',
  'Egyedi főzet': 'Custom Brew',
  'Főzet': 'Brew',
};

export function ThemeLangProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('potion_theme') === 'dark' ? 'dark' : 'light';
    } catch (_) {
      return 'light';
    }
  });

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem('potion_lang') === 'en' ? 'en' : 'hu';
    } catch (_) {
      return 'hu';
    }
  });

  // Tailwind class-alapú sötét mód (.dark a <html> elemen) + localStorage mentés
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('potion_theme', theme);
    } catch (_) {}
  }, [theme]);

  // Nyelv mentése localStorage-ba
  useEffect(() => {
    document.documentElement.lang = lang;
    try {
      localStorage.setItem('potion_lang', lang);
    } catch (_) {}
  }, [lang]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const toggleLang = () => setLang((prev) => (prev === 'hu' ? 'en' : 'hu'));

  const t = (key, fallback = key) => {
    return TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.hu[key] ?? fallback;
  };

  const trCategory = (catName) => {
    if (!catName) return t('card.defaultCategory');
    if (lang === 'en') return CATEGORY_EN[catName] || catName;
    return catName;
  };

  return (
    <ThemeLangContext.Provider
      value={{
        theme,
        isDark: theme === 'dark',
        setTheme,
        toggleTheme,
        lang,
        setLang,
        toggleLang,
        t,
        trCategory,
      }}
    >
      {children}
    </ThemeLangContext.Provider>
  );
}

export function useThemeLang() {
  return useContext(ThemeLangContext);
}
