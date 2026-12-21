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