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

document.querySelectorAll('.exhibit-card').forEach((card) => {
  card.addEventListener('click', async () => {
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
  });
});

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