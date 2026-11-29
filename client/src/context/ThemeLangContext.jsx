import React, { createContext, useState, useEffect, useContext } from 'react';
import { formatFantasyCurrency } from '../utils/currency';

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
    'profile.orders': 'Rendelések',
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

    // Közös
    'common.decrease': 'Csökkentés',
    'common.increase': 'Növelés',
    'common.remove': 'Törlés',
    'nav.mainMenu': 'Főmenü',
    'ticker.aria': 'Hírek és kedvezmények',
    'shop.loadError': 'Nem sikerült betölteni a termékeket. Próbáld újra később.',
    'home.featuredError': 'A kiemelt termékek most nem érhetők el.',

    // Termék részletek
    'detail.back': 'Vissza a termékekhez',
    'detail.notFound': 'Ez a termék nem található.',
    'detail.loadError': 'Nem sikerült betölteni a terméket.',
    'detail.inStock': 'Raktáron: {n} db',
    'detail.quantity': 'Mennyiség',

    // Kosár és kereső
    'cart.empty': 'A kosarad jelenleg üres, mint egy kimerült manakristály...',
    'cart.perUnit': '/ db',
    'search.dialog': 'Keresés',
    'search.productsTitle': 'Talált varázsitalok ({n})',
    'search.blogsTitle': 'Kapcsolódó alkimista cikkek ({n})',
    'search.error': 'A keresés most nem sikerült. Próbáld újra.',

    // Pénztár
    'checkout.title': 'Rendelés véglegesítése (Pénztár)',
    'checkout.shippingTitle': 'Szállítási és címzési adatok',
    'checkout.name': 'Kalandor neve',
    'checkout.email': 'E-mail cím (Holló-értesítő)',
    'checkout.realm': 'Birodalmi tartomány',
    'checkout.address': 'Kunyhó / Tábor / Vár címe',
    'checkout.addressPlaceholder': 'pl. Alkímia utca 12., 2. emelet',
    'checkout.billing': 'Számlázási cím (opcionális)',
    'checkout.billingPlaceholder': 'Megegyezik a szállítási címmel',
    'checkout.note': 'Megjegyzés a Holló-postásnak',
    'checkout.notePlaceholder': 'pl. Dobd be a toronyablakon',
    'checkout.payment': 'Fizetési mód:',
    'checkout.cod': 'Fizetés átvételkor (Utánvét)',
    'checkout.codHint': 'Az összeget akkor fizeted ki aranyban vagy ezüstben a futárnak, amikor átveszed a csomagot.',
    'checkout.card': 'Bankkártya (online)',
    'checkout.cardHint': 'Biztonságos online fizetés teszt üzemmódban.',
    'checkout.errEmpty': 'A kosarad üres!',
    'checkout.errName': 'Kérlek add meg a neved!',
    'checkout.errEmail': 'Kérlek adj meg egy érvényes e-mail címet!',
    'checkout.errAddress': 'Kérlek add meg a szállítási címet!',
    'checkout.errSubmit': 'Nem sikerült elküldeni a rendelést.',
    'checkout.errCardMin': 'Bankkártyával legalább 18 ezüst (175 Ft) értékben lehet fizetni, kisebb rendelésnél válassz utánvétet!',
    'checkout.emptyCart': 'A kosarad üres. Válassz néhány főzetet a rendeléshez!',
    'checkout.browse': 'Varázsitalok böngészése',
    'summary.title': 'Rendelés összegző',
    'summary.subtotal': 'Részösszeg:',
    'summary.shipping': 'Holló-futár díja:',
    'summary.free': 'Ingyenes (Mágikus)',
    'summary.total': 'Fizetendő végösszeg:',
    'summary.submit': 'Rendelés véglegesítése',
    'summary.submitting': 'Rendelés rögzítése...',
    'summary.badge': 'Mágiaügyi Minisztérium által hitelesítve',

    // Sikeres rendelés
    'success.title': 'Holló-küldemény rögzítve!',
    'success.orderNo': 'Rendelésszám: #{id}',
    'success.desc': 'Köszönjük a rendelésed! Az üstjeink már rotyognak, és mesteralkimistáink megkezdték a főzetek palackozását. A holló hamarosan útnak indul a megadott címre.',
    'success.payOnDelivery': 'Fizetendő átvételkor:',
    'success.paidByCard': 'Kifizetve bankkártyával:',
    'success.home': 'Vissza a főoldalra',
    'success.myOrders': 'Rendeléseim áttekintése',
    'success.verifying': 'Fizetés ellenőrzése...',
    'success.verifyingDesc': 'Egy pillanat, megkérdezzük a bankot.',
    'success.verifyFailed': 'A fizetést nem sikerült megerősíteni',
    'success.verifyFailedDesc': 'Ha levontak pénzt, jelezd nekünk a Kapcsolat oldalon.',
    'success.backToCheckout': 'Vissza a pénztárhoz',
    'success.noOrder': 'Nincs friss rendelés',
    'success.noOrderDesc': 'Úgy tűnik, most nem adtál le rendelést. Nézz körül a termékek között!',

    // Saját rendelések
    'orders.title': 'Rendeléseim',
    'orders.loading': 'Rendelések betöltése...',
    'orders.loadError': 'Nem sikerült betölteni a rendeléseidet.',
    'orders.empty': 'Még nem adtál le egyetlen rendelést sem a főzdénkben.',
    'orders.browse': 'Varázsitalok böngészése',
    'orders.loginNeeded': 'A rendeléseid megtekintéséhez jelentkezz be.',
    'orders.order': 'Rendelés #{id}',
    'orders.address': 'Cím:',
    'orders.total': 'Végösszeg:',

    // Admin keret
    'admin.checking': 'Adminisztrációs jogosultságok vizsgálata...',
    'admin.forbiddenTitle': 'Hozzáférés megtagadva!',
    'admin.forbiddenText': 'Csak az Alkimista Mesterek (Adminisztrátorok) léphetnek be a titkos laboratóriumba.',
    'admin.backToShop': 'Vissza a vásárlói térbe',
    'admin.navProducts': 'Varázsitalok kezelése',
    'admin.navAddProduct': 'Új főzet hozzáadása',
    'admin.navOrders': 'Beérkezett rendelések',
    'admin.navBlog': 'Blogbejegyzések',
    'admin.navNewPost': 'Új bejegyzés',
    'admin.navBack': 'Vissza a webshopba',
    'admin.menuAria': 'Admin menü',

    // Kapcsolat
    'contact.title': 'Kapcsolat',
    'contact.intro': 'Kérdésed van egy italról, vagy csak mesélnél egy kalandról? Itt megtalálsz minket.',
    'contact.team': 'A csapat',
    'contact.reach': 'Elérhetőségek',
    'contact.address': 'Varázslótorony, 7. emelet, Alkimista utca 1.',
    'contact.hours': 'Nyitva: hétfőtől péntekig, napkeltétől napnyugtáig',
    'contact.faq': 'Gyakori kérdések',
    'contact.formTitle': 'Üzenet a varázsmadárnak',
    'contact.formName': 'Neved',
    'contact.formNamePh': 'Pl. Elf Lilla',
    'contact.formEmail': 'Email címed',
    'contact.formMessage': 'Üzeneted',
    'contact.formMessagePh': 'Írd ide, miben segíthetünk',
    'contact.formSend': 'Küldés',
    'contact.formSending': 'Küldés folyamatban...',
    'contact.formSuccess': 'Köszönjük! A varázsmadár elvitte az üzenetedet, hamarosan válaszolunk.',
    'contact.errFields': 'Add meg a neved, az email címed és legalább 10 karakteres üzenetet!',
    'contact.errSend': 'Nem sikerült elküldeni az üzenetet, próbáld újra később!',
    'contact.formNote': 'Az üzenetedre a megadott email címre válaszolunk.',

    // Főzetkeverő (képernyőolvasó szövegek)
    'builder.addAria': '{name} az üstbe',
    'builder.removeAria': '{name} kivétele az üstből',
    'builder.removeTitle': '{name} · kattints a kivételhez',
    'builder.slotsAria': 'Az üstbe tett hozzávalók',
    'builder.announce': '{name} az üstben. {n} a {max} hozzávalóból.',
    'builder.cauldronAria': 'Üst: húzd ide a hozzávalókat',

    // Belépés kiegészítések
    'auth.showPassword': 'Jelszó megjelenítése',
    'auth.hidePassword': 'Jelszó elrejtése',
    'auth.modeAria': 'Belépés vagy regisztráció',
    'auth.moodAria': 'A cica hangulatának kipróbálása',
    'notFound.title': 'Ez az oldal elveszett a ködben.',
    'notFound.back': 'Vissza a főoldalra',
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
    'profile.orders': 'My Orders',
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

    // Common
    'common.decrease': 'Decrease',
    'common.increase': 'Increase',
    'common.remove': 'Remove',
    'nav.mainMenu': 'Main menu',
    'ticker.aria': 'News and offers',
    'shop.loadError': 'Could not load the products. Please try again later.',
    'home.featuredError': 'Featured products are unavailable right now.',

    // Product detail
    'detail.back': 'Back to products',
    'detail.notFound': 'This product could not be found.',
    'detail.loadError': 'Could not load the product.',
    'detail.inStock': 'In stock: {n}',
    'detail.quantity': 'Quantity',

    // Cart & search
    'cart.empty': 'Your cart is as empty as a drained mana crystal...',
    'cart.perUnit': '/ pc',
    'search.dialog': 'Search',
    'search.productsTitle': 'Potions found ({n})',
    'search.blogsTitle': 'Related alchemy articles ({n})',
    'search.error': 'Search failed. Please try again.',

    // Checkout
    'checkout.title': 'Checkout',
    'checkout.shippingTitle': 'Shipping details',
    'checkout.name': 'Adventurer name',
    'checkout.email': 'Email (raven notifications)',
    'checkout.realm': 'Realm',
    'checkout.address': 'Hut / Camp / Castle address',
    'checkout.addressPlaceholder': 'e.g. 12 Alchemy Street, 2nd floor',
    'checkout.billing': 'Billing address (optional)',
    'checkout.billingPlaceholder': 'Same as shipping address',
    'checkout.note': 'Note for the raven courier',
    'checkout.notePlaceholder': 'e.g. Drop it through the tower window',
    'checkout.payment': 'Payment method:',
    'checkout.cod': 'Cash on delivery',
    'checkout.codHint': 'Pay the courier in gold or silver when you receive the package.',
    'checkout.card': 'Card (online)',
    'checkout.cardHint': 'Secure online payment in test mode.',
    'checkout.errEmpty': 'Your cart is empty!',
    'checkout.errName': 'Please enter your name!',
    'checkout.errEmail': 'Please enter a valid email address!',
    'checkout.errAddress': 'Please enter a shipping address!',
    'checkout.errSubmit': 'Could not place the order.',
    'checkout.errCardMin': 'Card payments need an order of at least 18 silver (175 HUF). For smaller orders choose cash on delivery!',
    'checkout.emptyCart': 'Your cart is empty. Pick a few potions first!',
    'checkout.browse': 'Browse potions',
    'summary.title': 'Order summary',
    'summary.subtotal': 'Subtotal:',
    'summary.shipping': 'Raven courier:',
    'summary.free': 'Free (magical)',
    'summary.total': 'Total due:',
    'summary.submit': 'Place order',
    'summary.submitting': 'Placing order...',
    'summary.badge': 'Certified by the Ministry of Magic',

    // Order success
    'success.title': 'Raven dispatched!',
    'success.orderNo': 'Order number: #{id}',
    'success.desc': 'Thank you for your order! Our cauldrons are bubbling and our master alchemists have started bottling your potions. The raven will be on its way soon.',
    'success.payOnDelivery': 'Due on delivery:',
    'success.paidByCard': 'Paid by card:',
    'success.home': 'Back to home',
    'success.myOrders': 'View my orders',
    'success.verifying': 'Verifying payment...',
    'success.verifyingDesc': 'One moment, we are asking the bank.',
    'success.verifyFailed': 'The payment could not be confirmed',
    'success.verifyFailedDesc': 'If you were charged, let us know on the Contact page.',
    'success.backToCheckout': 'Back to checkout',
    'success.noOrder': 'No recent order',
    'success.noOrderDesc': 'Looks like you have not placed an order just now. Have a look around the shop!',

    // My orders
    'orders.title': 'My Orders',
    'orders.loading': 'Loading orders...',
    'orders.loadError': 'Could not load your orders.',
    'orders.empty': 'You have not placed any orders at our brewery yet.',
    'orders.browse': 'Browse potions',
    'orders.loginNeeded': 'Sign in to see your orders.',
    'orders.order': 'Order #{id}',
    'orders.address': 'Address:',
    'orders.total': 'Total:',

    // Admin shell
    'admin.checking': 'Checking admin permissions...',
    'admin.forbiddenTitle': 'Access denied!',
    'admin.forbiddenText': 'Only Master Alchemists (administrators) may enter the secret laboratory.',
    'admin.backToShop': 'Back to the shop',
    'admin.navProducts': 'Manage potions',
    'admin.navAddProduct': 'Add new potion',
    'admin.navOrders': 'Incoming orders',
    'admin.navBlog': 'Blog posts',
    'admin.navNewPost': 'New post',
    'admin.navBack': 'Back to the webshop',
    'admin.menuAria': 'Admin menu',

    // Contact
    'contact.title': 'Contact',
    'contact.intro': 'Got a question about a potion, or just want to tell us about an adventure? Here is where to find us.',
    'contact.team': 'The team',
    'contact.reach': 'Get in touch',
    'contact.address': 'Wizard Tower, 7th floor, 1 Alchemist Street',
    'contact.hours': 'Open Monday to Friday, sunrise to sunset',
    'contact.faq': 'Frequently asked questions',
    'contact.formTitle': 'Message the magic bird',
    'contact.formName': 'Your name',
    'contact.formNamePh': 'e.g. Elf Lilla',
    'contact.formEmail': 'Your email',
    'contact.formMessage': 'Your message',
    'contact.formMessagePh': 'Tell us how we can help',
    'contact.formSend': 'Send',
    'contact.formSending': 'Sending...',
    'contact.formSuccess': 'Thank you! The magic bird has taken your message, we will reply soon.',
    'contact.errFields': 'Please enter your name, your email and a message of at least 10 characters!',
    'contact.errSend': 'Could not send your message, please try again later!',
    'contact.formNote': 'We will reply to the email address you provide.',

    // Potion builder (screen reader texts)
    'builder.addAria': 'Add {name} to the cauldron',
    'builder.removeAria': 'Remove {name} from the cauldron',
    'builder.removeTitle': '{name} · click to remove',
    'builder.slotsAria': 'Ingredients in the cauldron',
    'builder.announce': '{name} is in the cauldron. {n} of {max} ingredients.',
    'builder.cauldronAria': 'Cauldron: drop ingredients here',

    // Auth extras
    'auth.showPassword': 'Show password',
    'auth.hidePassword': 'Hide password',
    'auth.modeAria': 'Sign in or register',
    'auth.moodAria': 'Try the cat moods',
    'notFound.title': 'This page got lost in the mist.',
    'notFound.back': 'Back to home',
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

  // vars: a szövegben lévő {nev} helyőrzők értékei, pl. t('detail.inStock', { n: 5 })
  const t = (key, vars) => {
    const text = TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.hu[key] ?? key;
    if (!vars) return text;
    return text.replace(/\{(\w+)\}/g, (m, name) => (vars[name] !== undefined ? String(vars[name]) : m));
  };

  // Ár formázása az aktuális nyelven (arany/ezüst vagy gold/silver)
  const fmt = (ezust) => formatFantasyCurrency(ezust, lang);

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
        fmt,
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
