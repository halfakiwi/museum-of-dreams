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
const journalEmpty = document.querySelector('#journal-empty');
const journalStorageKey = 'museum-of-dreams-journal';
const journalCopyByLanguage = {
  en: {
    nav: 'Dream Journal',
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
    savedCount: 'saved',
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
  }
};
const journalCopy = journalCopyByLanguage.en;

document.querySelectorAll('[data-journal-copy]').forEach((element) => {
  const copy = journalCopy[element.dataset.journalCopy];
  if (typeof copy === 'string') {
    element.textContent = copy;
  }
});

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
  document.querySelectorAll('.exhibit-card').forEach((card) => {
    const favoriteButton = card.querySelector('.favorite-toggle');
    const isFavorite = favoriteIds.has(card.dataset.exhibitId);
    const title = card.querySelector('.exhibit-title').textContent;

    favoriteButton.setAttribute('aria-pressed', String(isFavorite));
    favoriteButton.setAttribute('aria-label', `${isFavorite ? 'Remove' : 'Add'} ${title} ${isFavorite ? 'from' : 'to'} favorites`);
    favoriteButton.title = `${isFavorite ? 'Remove' : 'Add'} ${title} ${isFavorite ? 'from' : 'to'} favorites`;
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
  favoritesLink.setAttribute('aria-label', `Favorites, ${count} saved ${count === 1 ? 'exhibit' : 'exhibits'}`);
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
  updateJournalCharacterCount();
}

function showJournalError(message, field) {
  journalStatus.hidden = true;
  journalError.textContent = message;
  journalError.hidden = false;
  field.focus();
}

function validateJournalForm() {
  const title = journalTitle.value.trim();
  const description = journalDescription.value;

  if (!title) {
    showJournalError(journalCopy.titleRequired, journalTitle);
    return null;
  }
  if (journalTitle.value.length > 80) {
    showJournalError(journalCopy.titleTooLong, journalTitle);
    return null;
  }
  if (!isValidJournalDate(journalDate.value)) {
    showJournalError(journalCopy.dateInvalid, journalDate);
    return null;
  }
  if (!description.trim()) {
    showJournalError(journalCopy.descriptionRequired, journalDescription);
    return null;
  }
  if (description.length > 2000) {
    showJournalError(journalCopy.descriptionTooLong, journalDescription);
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
      journalStatus.textContent = journalCopy.deleted;
      journalStatus.hidden = false;
    } else {
      journalError.textContent = journalCopy.storageUnavailable;
      journalError.hidden = false;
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
    journalStatus.textContent = existingEntry ? journalCopy.updated : journalCopy.saved;
    journalStatus.hidden = false;
  } else {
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
  const response = await fetch('/api/interpret', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ symbol, language })
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'The interpretation could not be loaded.');
  }

  return data;
}

function showInterpretation(data) {
  dialogSymbol.textContent = `Exhibit · ${data.symbol}`;
  dialogTitle.textContent = data.title;
  dialogInterpretation.textContent = data.interpretation;
  dialogQuestion.textContent = data.question;
  dialogError.hidden = true;

  if (!interpretationDialog.open) {
    interpretationDialog.showModal();
  }
}

function showDialogError(message) {
  dialogSymbol.textContent = 'The exhibit is unavailable';
  dialogTitle.textContent = 'A pause in the collection';
  dialogInterpretation.textContent = '';
  dialogQuestion.textContent = '';
  dialogError.textContent = message;
  dialogError.hidden = false;

  if (!interpretationDialog.open) {
    interpretationDialog.showModal();
  }
}

async function openExhibit(card) {
  const symbol = card.dataset.symbol;
  symbolInput.value = symbol;
  interpretError.hidden = true;
  dialogSymbol.textContent = `Exhibit · ${symbol}`;
  dialogTitle.textContent = 'Listening for a meaning';
  dialogInterpretation.textContent = 'Gathering this symbol from the collection...';
  dialogQuestion.textContent = '';
  dialogError.hidden = true;
  interpretationDialog.showModal();

  try {
    const data = await getInterpretation(symbol, languageSelect.value);
    showInterpretation(data);
  } catch (error) {
    showDialogError(error.message || 'Unable to contact the server.');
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
  interpretButton.disabled = true;
  interpretForm.setAttribute('aria-busy', 'true');

  try {
    const data = await getInterpretation(symbolInput.value, languageSelect.value);
    showInterpretation(data);
  } catch (error) {
    interpretError.textContent = error.message || 'Unable to contact the server.';
    interpretError.hidden = false;
  } finally {
    interpretButton.disabled = false;
    interpretForm.removeAttribute('aria-busy');
  }
});

dialogClose.addEventListener('click', () => interpretationDialog.close());

interpretationDialog.addEventListener('click', (event) => {
  if (event.target === interpretationDialog) {
    interpretationDialog.close();
  }
});