const interpretForm = document.querySelector('#interpret-form');
const symbolInput = document.querySelector('#symbol');
const languageSelect = document.querySelector('#language');
const interpretError = document.querySelector('#interpret-error');
const interpretButton = interpretForm.querySelector('button[type="submit"]');
const interpretationDialog = document.querySelector('#interpretation-dialog');
const dialogClose = document.querySelector('#dialog-close');
const dialogSymbol = document.querySelector('#dialog-symbol');
const dialogTitle = document.querySelector('#interpret-title');
const dialogInterpretation = document.querySelector('#interpret-text');
const dialogQuestion = document.querySelector('#interpret-question');
const dialogError = document.querySelector('#dialog-error');
const galleryGrid = document.querySelector('#collection .exhibit-grid');
const favoritesGrid = document.querySelector('#favorites-grid');
const favoritesEmpty = document.querySelector('#favorites-empty');
const favoriteCount = document.querySelector('#favorite-count');
const favoriteCountNav = document.querySelector('#favorite-count-nav');
const favoritesLink = document.querySelector('#favorites-link');
const favoriteCountLabel = document.querySelector('#favorite-count-label');
const favoriteStorageKey = 'museum-of-dreams-favorites';
const exhibitCards = new Map();
const journalForm = document.querySelector('#journal-form');
const journalTitle = document.querySelector('#journal-entry-title');
const journalDate = document.querySelector('#journal-entry-date');
const journalDescription = document.querySelector('#journal-entry-description');
const journalEntryId = document.querySelector('#journal-entry-id');
const journalSave = document.querySelector('#journal-save');
const journalCancel = document.querySelector('#journal-cancel');
const journalError = document.querySelector('#journal-error');
const journalStatus = document.querySelector('#journal-status');
const journalCharacterCount = document.querySelector('#journal-character-count');
const journalEntriesContainer = document.querySelector('#journal-entries');
const journalEntryCount = document.querySelector('#journal-entry-count');
const journalSavedLabel = document.querySelector('#journal-saved-label');
const journalEmpty = document.querySelector('#journal-empty');
const journalStorageKey = 'museum-of-dreams-journal';
const themeStorageKey = 'museum-of-dreams-theme';
const languageStorageKey = 'museum-of-dreams-language';
const themeColorMeta = document.querySelector('meta[name="theme-color"]');
const languageButtons = document.querySelectorAll('[data-language]');
const themeToggleButtons = document.querySelectorAll('.theme-toggle');
const museumEntrance = document.querySelector('#museum-entrance');
const entranceEnterButton = document.querySelector('#entrance-enter');
const entranceReplayButton = document.querySelector('#entrance-replay');
const entranceFlightStars = document.querySelector('#entrance-flight-stars');
const entranceSessionKey = 'museum-of-dreams-entrance-seen';
let entranceRunning = false;

function readPreference(key, allowedValues, fallback) {
  try {
    const storedValue = localStorage.getItem(key);
    return allowedValues.includes(storedValue) ? storedValue : fallback;
  } catch {
    return fallback;
  }
}

let currentTheme = readPreference(themeStorageKey, ['dark', 'light'], document.documentElement.dataset.theme || 'dark');
let currentLanguage = readPreference(languageStorageKey, ['en', 'es'], document.documentElement.lang || 'en');
let requestedLanguage = currentLanguage;
let languageTransitionToken = 0;
let interpretationRequestToken = 0;
let activeDialogSymbol = null;
let dialogErrorKey = '';
let interpretErrorKey = '';

const translations = {
  en: {
    documentTitle: 'The Museum of Dreams',
    documentDescription: 'A quiet museum of dream symbols, imagination, and reflection.',
    skipLink: 'Skip to the exhibits',
    brand: 'The Museum of Dreams',
    brandHomeLabel: 'The Museum of Dreams home',
    mainNavigationLabel: 'Main navigation',
    navCollection: 'The Collection',
    navFavorites: 'Favorites',
    navJournal: 'Dream Journal',
    navLookup: 'Interpret a Symbol',
    languageSwitchLabel: 'Choose language',
    switchEnglish: 'Switch to English',
    switchSpanish: 'Switch to Spanish',
    themeDark: 'Midnight Dreams',
    themeLight: 'Daydreams',
    switchToLight: 'Switch to Daydreams light theme',
    switchToDark: 'Switch to Midnight Dreams dark theme',
    heroEyebrow: 'A museum between worlds',
    heroTitle: 'The Museum of Dreams',
    heroSubtitle: 'Somewhere between sleep and reality.',
    enterMuseum: 'Enter the Museum',
    replayEntrance: 'Replay Entrance',
    exploreExhibits: 'Explore the Exhibits',
    exploreAllExhibits: 'Explore all twelve exhibits',
    galleryEyebrow: 'The gallery',
    exhibitCount: '12 exhibits',
    galleryTitle: 'The Dream Collection',
    gallerySubtitle: 'Every dream holds a story.',
    exploreCard: 'Explore',
    favoritesEyebrow: 'The keepsakes',
    favoritesSaved: (count) => count === 1 ? 'exhibit saved' : 'exhibits saved',
    favoritesTitle: 'Your Dream Collection',
    favoritesSubtitle: 'Keep the dreams that speak to you.',
    favoritesEmpty: 'Your collection awaits its first dream.',
    favoritesAriaLabel: (count) => `Favorites, ${count} saved ${count === 1 ? 'exhibit' : 'exhibits'}`,
    favoriteAdd: (title) => `Add ${title} to favorites`,
    favoriteRemove: (title) => `Remove ${title} from favorites`,
    lookupEyebrow: 'A closer look',
    lookupTitle: 'Follow a symbol.',
    lookupDescription: 'Choose a dream symbol and language to open its interpretation.',
    lookupSymbolLabel: 'Dream symbol',
    lookupLanguageLabel: 'Interpretation language',
    lookupPlaceholder: 'Try moon or forest',
    lookupSubmit: 'Interpret',
    languageEnglish: 'English',
    languageSpanish: 'Español',
    footerNote: 'Curated in the quiet hours.',
    backToTop: 'Return to the beginning ↑',
    dialogClose: 'Close interpretation',
    dialogReflection: 'A question to carry',
    dialogExhibit: 'Exhibit',
    dialogUnavailable: 'The exhibit is unavailable',
    dialogPause: 'A pause in the collection',
    dialogLoading: 'Listening for a meaning',
    dialogLoadingText: 'Gathering this symbol from the collection...',
    interpretationFailure: 'The interpretation could not be loaded.',
    networkError: 'Unable to contact the server.',
    journal: {
      eyebrow: 'The quiet pages',
      heading: 'The Dream Journal',
      subtitle: 'Some dreams deserve to be remembered.',
      formHeading: 'Capture a dream',
      titleLabel: 'Dream title',
      dateLabel: 'Date',
      descriptionLabel: 'Dream description',
      save: 'Save this dream',
      update: 'Update this dream',
      cancel: 'Cancel edit',
      privacy: 'Your entries are stored locally in this browser, are not encrypted, and should not contain sensitive personal information.',
      archiveEyebrow: 'A personal archive',
      rememberedHeading: 'Dreams Remembered',
      savedCount: (count) => count === 1 ? 'dream saved' : 'dreams saved',
      empty: 'Your story is waiting to be written.',
      characters: (count) => `${count} / 2000 characters`,
      titleRequired: 'Please enter a dream title.',
      titleTooLong: 'Dream titles must be 80 characters or fewer.',
      dateInvalid: 'Please choose a valid date.',
      descriptionRequired: 'Please enter a dream description.',
      descriptionTooLong: 'Dream descriptions must be 2000 characters or fewer.',
      saved: 'Dream saved in this browser.',
      updated: 'Dream updated in this browser.',
      deleted: 'Dream removed from this browser.',
      edit: 'Edit',
      delete: 'Delete',
      deleteConfirmation: 'Delete this dream from your journal? This cannot be undone.',
      storageUnavailable: 'Browser storage is unavailable. This dream could not be saved.',
      locale: 'en-US'
    },
    exhibits: {
      moon: { title: 'The Moon', secondary: 'La Luna' },
      butterfly: { title: 'The Butterfly', secondary: 'La Mariposa' },
      ocean: { title: 'The Ocean', secondary: 'El Océano' },
      door: { title: 'The Hidden Door', secondary: 'La Puerta Oculta' },
      mirror: { title: 'The Mirror', secondary: 'El Espejo' },
      flight: { title: 'Flight', secondary: 'El Vuelo' },
      hourglass: { title: 'The Hourglass', secondary: 'El Reloj de Arena' },
      rose: { title: 'The Rose', secondary: 'La Rosa' },
      ex: { title: 'The Former Lover', secondary: 'El Amor del Pasado' },
      forest: { title: 'The Forest', secondary: 'El Bosque' },
      stars: { title: 'The Stars', secondary: 'Las Estrellas' },
      staircase: { title: 'The Staircase', secondary: 'La Escalera' }
    },
    apiErrors: {}
  },
  es: {
    documentTitle: 'El Museo de los Sueños',
    documentDescription: 'Un museo sereno de símbolos oníricos, imaginación y reflexión.',
    skipLink: 'Ir a las exposiciones',
    brand: 'El Museo de los Sueños',
    brandHomeLabel: 'Inicio: El Museo de los Sueños',
    mainNavigationLabel: 'Navegación principal',
    navCollection: 'La Colección',
    navFavorites: 'Favoritos',
    navJournal: 'Diario de Sueños',
    navLookup: 'Interpretar un símbolo',
    languageSwitchLabel: 'Elegir idioma',
    switchEnglish: 'Cambiar a inglés',
    switchSpanish: 'Cambiar a español',
    themeDark: 'Sueños de Medianoche',
    themeLight: 'Ensueños',
    switchToLight: 'Cambiar al tema claro Ensueños',
    switchToDark: 'Cambiar al tema oscuro Sueños de Medianoche',
    heroEyebrow: 'Un museo entre mundos',
    heroTitle: 'El Museo de los Sueños',
    heroSubtitle: 'En algún lugar entre el sueño y la realidad.',
    enterMuseum: 'Entrar al Museo',
    replayEntrance: 'Repetir la entrada',
    exploreExhibits: 'Explorar las exposiciones',
    exploreAllExhibits: 'Explorar las doce exposiciones',
    galleryEyebrow: 'La galería',
    exhibitCount: '12 exposiciones',
    galleryTitle: 'La Colección de Sueños',
    gallerySubtitle: 'Cada sueño guarda una historia.',
    exploreCard: 'Explorar',
    favoritesEyebrow: 'Los recuerdos',
    favoritesSaved: (count) => count === 1 ? 'exhibición guardada' : 'exhibiciones guardadas',
    favoritesTitle: 'Tu Colección de Sueños',
    favoritesSubtitle: 'Guarda los sueños que te hablan.',
    favoritesEmpty: 'Tu colección espera su primer sueño.',
    favoritesAriaLabel: (count) => `Favoritos, ${count} ${count === 1 ? 'exhibición guardada' : 'exhibiciones guardadas'}`,
    favoriteAdd: (title) => `Añadir ${title} a favoritos`,
    favoriteRemove: (title) => `Quitar ${title} de favoritos`,
    lookupEyebrow: 'Una mirada más cercana',
    lookupTitle: 'Sigue un símbolo.',
    lookupDescription: 'Elige un símbolo onírico y un idioma para descubrir su interpretación.',
    lookupSymbolLabel: 'Símbolo del sueño',
    lookupLanguageLabel: 'Idioma de interpretación',
    lookupPlaceholder: 'Prueba luna o bosque',
    lookupSubmit: 'Interpretar',
    languageEnglish: 'Inglés',
    languageSpanish: 'Español',
    footerNote: 'Curado en las horas tranquilas.',
    backToTop: 'Volver al inicio ↑',
    dialogClose: 'Cerrar interpretación',
    dialogReflection: 'Una pregunta para recordar',
    dialogExhibit: 'Exposición',
    dialogUnavailable: 'La exposición no está disponible',
    dialogPause: 'Una pausa en la colección',
    dialogLoading: 'Escuchando el significado',
    dialogLoadingText: 'Buscando este símbolo en la colección...',
    interpretationFailure: 'No se pudo cargar la interpretación.',
    networkError: 'No se pudo conectar con el servidor.',
    journal: {
      eyebrow: 'Las páginas tranquilas',
      heading: 'El Diario de Sueños',
      subtitle: 'Algunos sueños merecen ser recordados.',
      formHeading: 'Anota un sueño',
      titleLabel: 'Título del sueño',
      dateLabel: 'Fecha',
      descriptionLabel: 'Descripción del sueño',
      save: 'Guardar este sueño',
      update: 'Actualizar este sueño',
      cancel: 'Cancelar edición',
      privacy: 'Tus entradas se guardan localmente en este navegador y no están cifradas. No incluyas información personal sensible.',
      archiveEyebrow: 'Un archivo personal',
      rememberedHeading: 'Sueños recordados',
      savedCount: (count) => count === 1 ? 'sueño guardado' : 'sueños guardados',
      empty: 'Tu historia espera ser escrita.',
      characters: (count) => `${count} / 2000 caracteres`,
      titleRequired: 'Escribe un título para el sueño.',
      titleTooLong: 'El título no puede superar los 80 caracteres.',
      dateInvalid: 'Elige una fecha válida.',
      descriptionRequired: 'Escribe una descripción del sueño.',
      descriptionTooLong: 'La descripción no puede superar los 2000 caracteres.',
      saved: 'Sueño guardado en este navegador.',
      updated: 'Sueño actualizado en este navegador.',
      deleted: 'Sueño eliminado de este navegador.',
      edit: 'Editar',
      delete: 'Eliminar',
      deleteConfirmation: '¿Eliminar este sueño del diario? No se puede deshacer.',
      storageUnavailable: 'El almacenamiento del navegador no está disponible. No se pudo guardar el sueño.',
      locale: 'es-ES'
    },
    exhibits: {
      moon: { title: 'La Luna', secondary: 'The Moon' },
      butterfly: { title: 'La Mariposa', secondary: 'The Butterfly' },
      ocean: { title: 'El Océano', secondary: 'The Ocean' },
      door: { title: 'La Puerta Oculta', secondary: 'The Hidden Door' },
      mirror: { title: 'El Espejo', secondary: 'The Mirror' },
      flight: { title: 'El Vuelo', secondary: 'Flight' },
      hourglass: { title: 'El Reloj de Arena', secondary: 'The Hourglass' },
      rose: { title: 'La Rosa', secondary: 'The Rose' },
      ex: { title: 'El Amor del Pasado', secondary: 'The Former Lover' },
      forest: { title: 'El Bosque', secondary: 'The Forest' },
      stars: { title: 'Las Estrellas', secondary: 'The Stars' },
      staircase: { title: 'La Escalera', secondary: 'The Staircase' }
    },
    apiErrors: {
      'Request body must be a JSON object.': 'El cuerpo de la solicitud debe ser un objeto JSON.',
      'Symbol is required.': 'Debes indicar un símbolo.',
      'Symbol must be a string.': 'El símbolo debe ser texto.',
      'Symbol must be 50 characters or fewer.': 'El símbolo no puede superar los 50 caracteres.',
      'Symbol cannot be empty.': 'El símbolo no puede estar vacío.',
      'Language is required.': 'Debes elegir un idioma.',
      'Language must be a string.': 'El idioma debe ser texto.',
      'Language must be "en" or "es".': 'El idioma debe ser inglés o español.',
      'Request body must contain valid JSON.': 'El cuerpo de la solicitud debe contener JSON válido.',
      'Request body must not exceed 10 KB.': 'El cuerpo de la solicitud no puede superar los 10 KB.',
      'An unexpected server error occurred.': 'Se produjo un error inesperado en el servidor.'
    }
  }
};

let journalCopy = translations[currentLanguage].journal;
let dialogErrorMessage = '';
let interpretErrorMessage = '';

function translate(key, language = currentLanguage) {
  return translations[language][key] ?? translations.en[key] ?? key;
}

function localizeApiError(message, language = currentLanguage) {
  if (!message) {
    return translate('interpretationFailure', language);
  }
  if (language === 'en') {
    return message;
  }

  const unknownSymbol = message.match(/^Unknown symbol: (.*)\.$/);
  if (unknownSymbol) {
    return `Símbolo desconocido: ${unknownSymbol[1]}.`;
  }
  return translations.es.apiErrors[message] || translate('networkError', language);
}

const journalTranslationKeys = {
  journalEyebrow: 'eyebrow',
  journalHeading: 'heading',
  journalSubtitle: 'subtitle',
  journalFormHeading: 'formHeading',
  journalTitleLabel: 'titleLabel',
  journalDateLabel: 'dateLabel',
  journalDescriptionLabel: 'descriptionLabel',
  journalSave: 'save',
  journalCancel: 'cancel',
  journalPrivacy: 'privacy',
  journalArchiveEyebrow: 'archiveEyebrow',
  journalRememberedHeading: 'rememberedHeading',
  journalSavedCount: 'savedCount',
  journalEmpty: 'empty'
};

function getTranslationValue(key, language = currentLanguage) {
  const journalKey = journalTranslationKeys[key];
  return journalKey ? translations[language].journal[journalKey] : translations[language][key];
}

function updateThemeControl() {
  const copy = translations[currentLanguage];
  const isLight = currentTheme === 'light';
  const actionLabel = isLight ? copy.switchToDark : copy.switchToLight;

  themeToggleButtons.forEach((button) => {
    button.setAttribute('aria-label', actionLabel);
    button.title = actionLabel;
    button.setAttribute('aria-pressed', String(isLight));
    const label = button.querySelector('.theme-toggle-label');
    label.textContent = isLight ? copy.themeLight : copy.themeDark;
  });
}

function applyTheme(theme, persist = false) {
  currentTheme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = currentTheme;
  themeColorMeta.content = currentTheme === 'light' ? '#faf3e8' : '#171122';
  updateThemeControl();

  if (persist) {
    try {
      localStorage.setItem(themeStorageKey, currentTheme);
    } catch {
    }
  }
}

function applyTranslations(language) {
  const copy = translations[language];
  currentLanguage = language;
  requestedLanguage = language;
  journalCopy = copy.journal;
  document.documentElement.lang = language;
  document.title = copy.documentTitle;
  document.querySelector('meta[name="description"]').content = copy.documentDescription;

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const value = getTranslationValue(element.dataset.i18n, language);
    if (typeof value === 'string') {
      element.textContent = value;
    }
  });
  document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
    const value = getTranslationValue(element.dataset.i18nAriaLabel, language);
    if (typeof value === 'string') {
      element.setAttribute('aria-label', value);
    }
  });
  document.querySelectorAll('[data-i18n-title]').forEach((element) => {
    element.title = getTranslationValue(element.dataset.i18nTitle, language);
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach((element) => {
    element.placeholder = getTranslationValue(element.dataset.i18nPlaceholder, language);
  });
  document.querySelectorAll('[data-i18n-content]').forEach((element) => {
    element.content = getTranslationValue(element.dataset.i18nContent, language);
  });

  document.querySelectorAll('.exhibit-card').forEach((card) => {
    const exhibit = copy.exhibits[card.dataset.symbol];
    if (!exhibit) {
      return;
    }

    card.querySelector('.exhibit-title').textContent = exhibit.title;
    card.querySelector('.exhibit-translation').textContent = exhibit.secondary;
    card.querySelector('.exhibit-open').setAttribute('aria-label', `${copy.exploreCard} ${exhibit.title}`);
  });

  languageSelect.value = language;
  languageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
  favoriteCountLabel.textContent = copy.favoritesSaved(favoriteIds.size);
  favoritesLink.setAttribute('aria-label', copy.favoritesAriaLabel(favoriteIds.size));
  updateFavoriteButtons();
  updateThemeControl();
  updateJournalCharacterCount();
  journalSave.textContent = journalEntryId.value ? journalCopy.update : journalCopy.save;
  journalCancel.textContent = journalCopy.cancel;
  journalEntryCount.textContent = String(journalEntries.length);
  journalSavedLabel.textContent = journalCopy.savedCount(journalEntries.length);
  updateJournalEntryLanguage();

  if (journalError.dataset.messageKey) {
    journalError.textContent = journalCopy[journalError.dataset.messageKey];
  }
  if (journalStatus.dataset.messageKey) {
    journalStatus.textContent = journalCopy[journalStatus.dataset.messageKey];
  }
  if (interpretErrorKey) {
    interpretError.textContent = copy[interpretErrorKey];
  } else if (interpretErrorMessage) {
    interpretError.textContent = localizeApiError(interpretErrorMessage, language);
  }
  if (dialogErrorKey) {
    dialogError.textContent = copy[dialogErrorKey];
  } else if (dialogErrorMessage) {
    dialogError.textContent = localizeApiError(dialogErrorMessage, language);
  }
}

function updateJournalEntryLanguage() {
  journalEntriesContainer.querySelectorAll('.journal-entry').forEach((article) => {
    const entry = journalEntries.find((journalEntry) => journalEntry.id === article.dataset.entryId);
    if (!entry) {
      return;
    }

    const dateParts = entry.date.split('-').map(Number);
    const displayDate = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));
    const date = article.querySelector('.journal-entry-date');
    date.textContent = displayDate.toLocaleDateString(journalCopy.locale, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      timeZone: 'UTC'
    });
    const editButton = article.querySelector('.journal-entry-edit');
    const deleteButton = article.querySelector('.journal-entry-delete');
    editButton.textContent = journalCopy.edit;
    editButton.setAttribute('aria-label', `${journalCopy.edit}: ${entry.title}`);
    deleteButton.textContent = journalCopy.delete;
    deleteButton.setAttribute('aria-label', `${journalCopy.delete}: ${entry.title}`);
  });
}

function transitionReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

async function changeLanguage(language) {
  if (!['en', 'es'].includes(language) || language === requestedLanguage) {
    return;
  }

  requestedLanguage = language;
  languageButtons.forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.language === language));
  });
  languageSelect.value = language;
  try {
    localStorage.setItem(languageStorageKey, language);
  } catch {
  }

  const transitionToken = ++languageTransitionToken;
  const reduceMotion = transitionReducedMotion();
  if (!reduceMotion) {
    document.body.classList.add('language-fading');
    await new Promise((resolve) => window.setTimeout(resolve, 250));
  }

  if (transitionToken !== languageTransitionToken) {
    return;
  }

  applyTranslations(language);
  if (interpretationDialog.open && activeDialogSymbol) {
    refreshOpenInterpretation();
  }

  if (reduceMotion) {
    document.body.classList.remove('language-fading');
  } else {
    window.setTimeout(() => {
      if (transitionToken === languageTransitionToken) {
        document.body.classList.remove('language-fading');
      }
    }, 20);
  }
}

function setHomepageInert(isInert) {
  [...document.body.children].forEach((element) => {
    if (element === museumEntrance) {
      return;
    }

    element.inert = isInert;
  });
}

function createEntranceFlightStars() {
  entranceFlightStars.replaceChildren();
  if (transitionReducedMotion()) {
    return;
  }

  const isSmallScreen = window.matchMedia('(max-width: 600px)').matches;
  const particleCount = isSmallScreen ? 42 : 88;
  const radius = Math.hypot(window.innerWidth, window.innerHeight) * 0.72;

  for (let index = 0; index < particleCount; index += 1) {
    const star = document.createElement('span');
    const angle = index * 2.399963229728653;
    const travel = radius * (0.62 + (index % 4) * 0.12);
    star.className = 'entrance-flight-star';
    star.style.setProperty('--star-x', `${Math.cos(angle) * travel}px`);
    star.style.setProperty('--star-y', `${Math.sin(angle) * travel}px`);
    star.style.setProperty('--star-angle', `${angle}rad`);
    star.style.setProperty('--star-delay', `${(index % 22) * 32}ms`);
    star.style.setProperty('--star-size', `${2 + (index % 3)}px`);
    entranceFlightStars.append(star);
  }
}

function finishEntrance() {
  museumEntrance.classList.add('is-dissolving');
  window.setTimeout(() => {
    museumEntrance.hidden = true;
    document.documentElement.dataset.entranceSeen = 'true';
    delete document.documentElement.dataset.entranceActive;
    museumEntrance.classList.remove('is-moving', 'is-rushing', 'is-dissolving');
    entranceFlightStars.replaceChildren();
    entranceEnterButton.disabled = false;
    setHomepageInert(false);
    entranceRunning = false;

    document.querySelector('#hero-title').focus({ preventScroll: true });
  }, transitionReducedMotion() ? 240 : 430);
}

function startEntrance() {
  if (entranceRunning || museumEntrance.hidden) {
    return;
  }

  entranceRunning = true;
  museumEntrance.focus({ preventScroll: true });
  entranceEnterButton.disabled = true;
  window.scrollTo({ top: 0, behavior: 'instant' });
  const reduceMotion = transitionReducedMotion();
  createEntranceFlightStars();

  try {
    sessionStorage.setItem(entranceSessionKey, 'true');
  } catch {
  }

  window.setTimeout(() => museumEntrance.classList.add('is-moving'), 20);
  if (reduceMotion) {
    window.setTimeout(finishEntrance, 260);
    return;
  }

  window.setTimeout(() => museumEntrance.classList.add('is-rushing'), 220);
  window.setTimeout(finishEntrance, 1760);
}

function activateEntrance() {
  if (entranceRunning) {
    return;
  }

  museumEntrance.hidden = false;
  museumEntrance.classList.remove('is-moving', 'is-rushing', 'is-dissolving');
  document.documentElement.dataset.entranceActive = 'true';
  delete document.documentElement.dataset.entranceSeen;
  setHomepageInert(true);
  entranceEnterButton.disabled = false;
  entranceEnterButton.focus({ preventScroll: true });
}

function initializeEntrance() {
  if (document.documentElement.dataset.entranceSeen === 'true') {
    museumEntrance.hidden = true;
    return;
  }

  activateEntrance();
}

museumEntrance.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !entranceRunning) {
    startEntrance();
  }
  if (entranceRunning) {
    event.preventDefault();
    return;
  }
  if (event.key !== 'Tab') {
    return;
  }

  const focusableElements = [...museumEntrance.querySelectorAll('button:not([disabled])')];
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  if (!focusableElements.includes(document.activeElement)) {
    event.preventDefault();
    (event.shiftKey ? lastElement : firstElement).focus();
  } else if (event.shiftKey && document.activeElement === firstElement) {
    event.preventDefault();
    lastElement.focus();
  } else if (!event.shiftKey && document.activeElement === lastElement) {
    event.preventDefault();
    firstElement.focus();
  }
});

entranceEnterButton.addEventListener('click', () => startEntrance());
entranceReplayButton.addEventListener('click', activateEntrance);

galleryGrid.querySelectorAll('.exhibit-card').forEach((originalCard) => {
  const symbol = originalCard.dataset.symbol;
  const exhibitId = `dream-symbol-${symbol}`;
  const card = document.createElement('article');
  const openButton = document.createElement('button');
  const favoriteButton = document.createElement('button');
  const heart = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const heartPath = document.createElementNS('http://www.w3.org/2000/svg', 'path');

  card.className = originalCard.className;
  card.dataset.symbol = symbol;
  card.dataset.exhibitId = exhibitId;

  openButton.className = 'exhibit-open';
  openButton.type = 'button';
  openButton.setAttribute('aria-label', originalCard.getAttribute('aria-label'));
  while (originalCard.firstChild) {
    openButton.append(originalCard.firstChild);
  }

  favoriteButton.className = 'favorite-toggle';
  favoriteButton.type = 'button';
  favoriteButton.setAttribute('aria-pressed', 'false');
  favoriteButton.setAttribute('aria-label', 'Add exhibit to favorites');

  heart.setAttribute('viewBox', '0 0 24 24');
  heart.setAttribute('aria-hidden', 'true');
  heart.setAttribute('focusable', 'false');
  heartPath.setAttribute('d', 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z');
  heart.append(heartPath);
  favoriteButton.append(heart);
  card.append(openButton, favoriteButton);
  originalCard.replaceWith(card);
  exhibitCards.set(exhibitId, card);
});

function readFavoriteIds() {
  try {
    const storedFavorites = JSON.parse(localStorage.getItem(favoriteStorageKey) || '[]');
    if (!Array.isArray(storedFavorites)) {
      return new Set();
    }

    return new Set(storedFavorites.filter((id) => typeof id === 'string' && exhibitCards.has(id)));
  } catch {
    return new Set();
  }
}

const favoriteIds = readFavoriteIds();

function updateFavoriteButtons() {
  const copy = translations[currentLanguage];
  document.querySelectorAll('.exhibit-card').forEach((card) => {
    const favoriteButton = card.querySelector('.favorite-toggle');
    const isFavorite = favoriteIds.has(card.dataset.exhibitId);
    const title = card.querySelector('.exhibit-title').textContent;
    const label = isFavorite ? copy.favoriteRemove(title) : copy.favoriteAdd(title);

    favoriteButton.setAttribute('aria-pressed', String(isFavorite));
    favoriteButton.setAttribute('aria-label', label);
    favoriteButton.title = label;
  });
}

function renderFavorites() {
  favoritesGrid.replaceChildren();

  favoriteIds.forEach((id) => {
    const card = exhibitCards.get(id);
    if (card) {
      favoritesGrid.append(card.cloneNode(true));
    }
  });

  const count = favoritesGrid.childElementCount;
  favoriteCount.textContent = String(count);
  favoriteCountNav.textContent = String(count);
  favoriteCountLabel.textContent = translations[currentLanguage].favoritesSaved(count);
  favoritesLink.setAttribute('aria-label', translations[currentLanguage].favoritesAriaLabel(count));
  favoritesEmpty.hidden = count > 0;
  favoritesGrid.hidden = count === 0;
  updateFavoriteButtons();
}

function saveFavoriteIds() {
  try {
    localStorage.setItem(favoriteStorageKey, JSON.stringify([...favoriteIds]));
  } catch {
  }
}

function toggleFavorite(card) {
  const exhibitId = card.dataset.exhibitId;
  if (favoriteIds.has(exhibitId)) {
    favoriteIds.delete(exhibitId);
  } else {
    favoriteIds.add(exhibitId);
  }

  saveFavoriteIds();
  renderFavorites();
}

function isValidJournalDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const parsedDate = new Date(`${value}T00:00:00.000Z`);
  return Number.isFinite(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === value;
}

function readJournalEntries() {
  try {
    const storedEntries = JSON.parse(localStorage.getItem(journalStorageKey) || '[]');
    if (!Array.isArray(storedEntries)) {
      return [];
    }

    const seenIds = new Set();
    return storedEntries.filter((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) {
        return false;
      }

      const validEntry = typeof entry.id === 'string'
        && entry.id.length > 0
        && !seenIds.has(entry.id)
        && typeof entry.title === 'string'
        && entry.title.trim().length > 0
        && entry.title.length <= 80
        && isValidJournalDate(entry.date)
        && typeof entry.description === 'string'
        && entry.description.trim().length > 0
        && entry.description.length <= 2000;

      if (validEntry) {
        seenIds.add(entry.id);
      }
      return validEntry;
    }).map((entry) => ({
      id: entry.id,
      title: entry.title.trim(),
      date: entry.date,
      description: entry.description,
      createdAt: Number.isFinite(entry.createdAt) ? entry.createdAt : Date.parse(`${entry.date}T00:00:00.000Z`)
    }));
  } catch {
    return [];
  }
}

let journalEntries = readJournalEntries();

function getLocalDateValue() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function updateJournalCharacterCount() {
  journalCharacterCount.textContent = journalCopy.characters(journalDescription.value.length);
}

function saveJournalEntries() {
  try {
    localStorage.setItem(journalStorageKey, JSON.stringify(journalEntries));
    return true;
  } catch {
    journalError.dataset.messageKey = 'storageUnavailable';
    journalError.textContent = journalCopy.storageUnavailable;
    journalError.hidden = false;
    return false;
  }
}

function createJournalAction(action, label, entry) {
  const button = document.createElement('button');
  button.className = `journal-entry-${action}`;
  button.type = 'button';
  button.dataset.journalAction = action;
  button.dataset.entryId = entry.id;
  button.textContent = label;
  button.setAttribute('aria-label', `${label}: ${entry.title}`);
  return button;
}

function createJournalEntry(entry) {
  const article = document.createElement('article');
  const header = document.createElement('div');
  const titleGroup = document.createElement('div');
  const title = document.createElement('h4');
  const date = document.createElement('time');
  const actions = document.createElement('div');
  const description = document.createElement('p');
  const dateParts = entry.date.split('-').map(Number);
  const displayDate = new Date(Date.UTC(dateParts[0], dateParts[1] - 1, dateParts[2]));

  article.className = 'journal-entry';
  article.dataset.entryId = entry.id;
  header.className = 'journal-entry-header';
  titleGroup.className = 'journal-entry-title-group';
  title.className = 'journal-entry-title';
  title.textContent = entry.title;
  date.className = 'journal-entry-date';
  date.dateTime = entry.date;
  date.textContent = displayDate.toLocaleDateString(journalCopy.locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  });
  actions.className = 'journal-entry-actions';
  actions.append(
    createJournalAction('edit', journalCopy.edit, entry),
    createJournalAction('delete', journalCopy.delete, entry)
  );
  description.className = 'journal-entry-description';
  description.textContent = entry.description;

  titleGroup.append(title, date);
  header.append(titleGroup, actions);
  article.append(header, description);
  return article;
}

function renderJournalEntries() {
  const sortedEntries = [...journalEntries].sort((firstEntry, secondEntry) => (
    secondEntry.date.localeCompare(firstEntry.date) || secondEntry.createdAt - firstEntry.createdAt
  ));
  journalEntriesContainer.replaceChildren(...sortedEntries.map(createJournalEntry));
  journalEntryCount.textContent = String(sortedEntries.length);
  journalEmpty.hidden = sortedEntries.length > 0;
}

function resetJournalForm() {
  journalForm.reset();
  journalEntryId.value = '';
  journalDate.value = getLocalDateValue();
  journalSave.textContent = journalCopy.save;
  journalCancel.hidden = true;
  journalError.hidden = true;
  journalError.dataset.messageKey = '';
  journalStatus.hidden = true;
  journalStatus.dataset.messageKey = '';
  updateJournalCharacterCount();
}

function showJournalError(messageKey, field) {
  journalStatus.hidden = true;
  journalError.dataset.messageKey = messageKey;
  journalError.textContent = journalCopy[messageKey];
  journalError.hidden = false;
  field.focus();
}

function validateJournalForm() {
  const title = journalTitle.value.trim();
  const description = journalDescription.value;

  if (!title) {
    showJournalError('titleRequired', journalTitle);
    return null;
  }
  if (journalTitle.value.length > 80) {
    showJournalError('titleTooLong', journalTitle);
    return null;
  }
  if (!isValidJournalDate(journalDate.value)) {
    showJournalError('dateInvalid', journalDate);
    return null;
  }
  if (!description.trim()) {
    showJournalError('descriptionRequired', journalDescription);
    return null;
  }
  if (description.length > 2000) {
    showJournalError('descriptionTooLong', journalDescription);
    return null;
  }

  return { title, date: journalDate.value, description };
}

function createJournalEntryId() {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return window.crypto.randomUUID();
  }
  return `dream-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function editJournalEntry(entryId) {
  const entry = journalEntries.find((journalEntry) => journalEntry.id === entryId);
  if (!entry) {
    return;
  }

  journalEntryId.value = entry.id;
  journalTitle.value = entry.title;
  journalDate.value = entry.date;
  journalDescription.value = entry.description;
  journalSave.textContent = journalCopy.update;
  journalCancel.hidden = false;
  journalError.hidden = true;
  journalStatus.hidden = true;
  updateJournalCharacterCount();
  journalTitle.focus();
}

function handleJournalEntryAction(event) {
  const actionButton = event.target.closest('button[data-journal-action]');
  if (!actionButton) {
    return;
  }

  const { journalAction, entryId } = actionButton.dataset;
  if (journalAction === 'edit') {
    editJournalEntry(entryId);
    journalForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  if (journalAction === 'delete' && window.confirm(journalCopy.deleteConfirmation)) {
    journalEntries = journalEntries.filter((entry) => entry.id !== entryId);
    if (journalEntryId.value === entryId) {
      resetJournalForm();
    }
    const stored = saveJournalEntries();
    renderJournalEntries();
    if (stored) {
      journalStatus.dataset.messageKey = 'deleted';
      journalStatus.textContent = journalCopy.deleted;
      journalStatus.hidden = false;
    }
  }
}

journalDescription.addEventListener('input', () => {
  updateJournalCharacterCount();
  journalError.hidden = true;
});

journalForm.addEventListener('submit', (event) => {
  event.preventDefault();
  journalStatus.hidden = true;
  const validEntry = validateJournalForm();
  if (!validEntry) {
    return;
  }

  const editingId = journalEntryId.value;
  const existingEntry = journalEntries.find((entry) => entry.id === editingId);
  const savedEntry = {
    id: existingEntry ? existingEntry.id : createJournalEntryId(),
    ...validEntry,
    createdAt: existingEntry ? existingEntry.createdAt : Date.now()
  };

  if (existingEntry) {
    journalEntries = journalEntries.map((entry) => entry.id === editingId ? savedEntry : entry);
  } else {
    journalEntries.push(savedEntry);
  }

  const stored = saveJournalEntries();
  renderJournalEntries();
  resetJournalForm();
  if (stored) {
    journalStatus.dataset.messageKey = existingEntry ? 'updated' : 'saved';
    journalStatus.textContent = existingEntry ? journalCopy.updated : journalCopy.saved;
    journalStatus.hidden = false;
  } else {
    journalError.dataset.messageKey = 'storageUnavailable';
    journalError.textContent = journalCopy.storageUnavailable;
    journalError.hidden = false;
  }
});

journalEntriesContainer.addEventListener('click', handleJournalEntryAction);
journalCancel.addEventListener('click', () => {
  resetJournalForm();
  journalTitle.focus();
});
journalDate.value = getLocalDateValue();
updateJournalCharacterCount();
renderJournalEntries();

async function getInterpretation(symbol, language) {
  let response;
  try {
    response = await fetch('/api/interpret', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ symbol, language })
    });
  } catch {
    const error = new Error(translate('networkError', language));
    error.translationKey = 'networkError';
    throw error;
  }

  let data;
  try {
    data = await response.json();
  } catch {
    const error = new Error(translate('interpretationFailure', language));
    error.translationKey = 'interpretationFailure';
    throw error;
  }

  if (!response.ok) {
    const error = new Error(localizeApiError(data.error, language));
    error.apiMessage = data.error || '';
    throw error;
  }

  return data;
}

function showInterpretation(data) {
  activeDialogSymbol = data.symbol;
  dialogErrorMessage = '';
  dialogErrorKey = '';
  const exhibit = translations[currentLanguage].exhibits[data.symbol];
  dialogSymbol.textContent = `${translate('dialogExhibit')} · ${exhibit ? exhibit.title : data.symbol}`;
  dialogTitle.textContent = data.title;
  dialogInterpretation.textContent = data.interpretation;
  dialogQuestion.textContent = data.question;
  dialogError.hidden = true;

  if (!interpretationDialog.open) {
    interpretationDialog.showModal();
  }
}

function showDialogError(error) {
  dialogErrorMessage = error.apiMessage || '';
  dialogErrorKey = error.translationKey || '';
  dialogSymbol.textContent = translate('dialogUnavailable');
  dialogTitle.textContent = translate('dialogPause');
  dialogInterpretation.textContent = '';
  dialogQuestion.textContent = '';
  dialogError.textContent = dialogErrorKey
    ? translate(dialogErrorKey)
    : localizeApiError(dialogErrorMessage || error.message);
  dialogError.hidden = false;

  if (!interpretationDialog.open) {
    interpretationDialog.showModal();
  }
}

async function openExhibit(card) {
  const symbol = card.dataset.symbol;
  activeDialogSymbol = symbol;
  const requestToken = ++interpretationRequestToken;
  symbolInput.value = symbol;
  interpretError.hidden = true;
  const exhibit = translations[currentLanguage].exhibits[symbol];
  dialogSymbol.textContent = `${translate('dialogExhibit')} · ${exhibit ? exhibit.title : symbol}`;
  dialogTitle.textContent = translate('dialogLoading');
  dialogInterpretation.textContent = translate('dialogLoadingText');
  dialogQuestion.textContent = '';
  dialogError.hidden = true;
  interpretationDialog.showModal();

  try {
    const data = await getInterpretation(symbol, requestedLanguage);
    if (requestToken === interpretationRequestToken) {
      showInterpretation(data);
    }
  } catch (error) {
    if (requestToken === interpretationRequestToken) {
      showDialogError(error);
    }
  }
}

async function refreshOpenInterpretation() {
  const requestToken = ++interpretationRequestToken;
  const symbol = activeDialogSymbol;
  const exhibit = translations[currentLanguage].exhibits[symbol];
  dialogSymbol.textContent = `${translate('dialogExhibit')} · ${exhibit ? exhibit.title : symbol}`;
  dialogTitle.textContent = translate('dialogLoading');
  dialogInterpretation.textContent = translate('dialogLoadingText');
  dialogQuestion.textContent = '';
  dialogError.hidden = true;

  try {
    const data = await getInterpretation(symbol, currentLanguage);
    if (requestToken === interpretationRequestToken && interpretationDialog.open) {
      showInterpretation(data);
    }
  } catch (error) {
    if (requestToken === interpretationRequestToken && interpretationDialog.open) {
      showDialogError(error);
    }
  }
}

function handleExhibitAction(event) {
  const favoriteButton = event.target.closest('.favorite-toggle');
  if (favoriteButton) {
    event.preventDefault();
    toggleFavorite(favoriteButton.closest('.exhibit-card'));
    return;
  }

  const openButton = event.target.closest('.exhibit-open');
  if (openButton) {
    openExhibit(openButton.closest('.exhibit-card'));
  }
}

galleryGrid.addEventListener('click', handleExhibitAction);
favoritesGrid.addEventListener('click', handleExhibitAction);
renderFavorites();

interpretForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  interpretError.hidden = true;
  interpretErrorMessage = '';
  interpretErrorKey = '';
  interpretButton.disabled = true;
  interpretForm.setAttribute('aria-busy', 'true');

  try {
    const data = await getInterpretation(symbolInput.value, requestedLanguage);
    showInterpretation(data);
  } catch (error) {
    interpretErrorMessage = error.apiMessage || '';
    interpretErrorKey = error.translationKey || '';
    interpretError.textContent = error.message || translate('networkError');
    interpretError.hidden = false;
  } finally {
    interpretButton.disabled = false;
    interpretForm.removeAttribute('aria-busy');
  }
});

dialogClose.addEventListener('click', () => interpretationDialog.close());

interpretationDialog.addEventListener('close', () => {
  activeDialogSymbol = null;
  interpretationRequestToken += 1;
});

interpretationDialog.addEventListener('click', (event) => {
  if (event.target === interpretationDialog) {
    interpretationDialog.close();
  }
});

themeToggleButtons.forEach((button) => {
  button.addEventListener('click', () => {
    applyTheme(currentTheme === 'dark' ? 'light' : 'dark', true);
  });
});

languageButtons.forEach((button) => {
  button.addEventListener('click', () => changeLanguage(button.dataset.language));
});

languageSelect.addEventListener('change', () => changeLanguage(languageSelect.value));

applyTheme(currentTheme);
applyTranslations(currentLanguage);
initializeEntrance();
