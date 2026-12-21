const express = require('express');
const path = require('path');

const app = express();
const port = process.env.PORT || 3000;

const interpretations = {
  moon: {
    id: 'dream-symbol-moon',
    symbol: 'moon',
    title: { en: 'The Moon', es: 'La Luna' },
    interpretation: {
      en: 'The moon carries a quiet lantern through the dark, inviting you to notice what glows softly at the edge of attention.',
      es: 'La luna lleva una lámpara serena por la oscuridad e invita a notar aquello que brilla suavemente en el borde de la conciencia.'
    },
    question: {
      en: 'What quiet feeling or possibility would you like to give more room?',
      es: '¿A qué sentimiento o posibilidad tranquila te gustaría darle más espacio?'
    }
  },
  butterfly: {
    id: 'dream-symbol-butterfly',
    symbol: 'butterfly',
    title: { en: 'The Butterfly', es: 'La Mariposa' },
    interpretation: {
      en: 'A butterfly turns the air into a pageant of color, a small reminder that change can hold both delicacy and wonder.',
      es: 'Una mariposa convierte el aire en un desfile de color y recuerda que el cambio puede guardar delicadeza y asombro.'
    },
    question: {
      en: 'What part of your life is asking to be met with curiosity rather than certainty?',
      es: '¿Qué parte de tu vida pide que la recibas con curiosidad en vez de con certezas?'
    }
  },
  ocean: {
    id: 'dream-symbol-ocean',
    symbol: 'ocean',
    title: { en: 'The Ocean', es: 'El Océano' },
    interpretation: {
      en: 'The ocean gathers many currents into one vast horizon, making space for depth, movement, and stories still below the surface.',
      es: 'El océano reúne muchas corrientes en un horizonte inmenso y deja espacio para la profundidad, el movimiento y las historias bajo la superficie.'
    },
    question: {
      en: 'Which current in your life deserves a little more attention?',
      es: '¿Qué corriente de tu vida merece un poco más de atención?'
    }
  },
  door: {
    id: 'dream-symbol-door',
    symbol: 'door',
    title: { en: 'The Hidden Door', es: 'La Puerta Oculta' },
    interpretation: {
      en: 'A hidden door suggests an unseen threshold: not a promise of what lies beyond, but an invitation to imagine another room.',
      es: 'Una puerta oculta sugiere un umbral invisible: no promete lo que hay detrás, sino que invita a imaginar otra habitación.'
    },
    question: {
      en: 'What possibility have you been curious about but not yet explored?',
      es: '¿Qué posibilidad te ha dado curiosidad, aunque todavía no la hayas explorado?'
    }
  },
  mirror: {
    id: 'dream-symbol-mirror',
    symbol: 'mirror',
    title: { en: 'The Mirror', es: 'El Espejo' },
    interpretation: {
      en: 'A mirror offers a meeting between the familiar and the newly noticed, reflecting not only a face but the stories we tell about it.',
      es: 'Un espejo propicia un encuentro entre lo conocido y lo recién descubierto; refleja un rostro y también las historias que contamos sobre él.'
    },
    question: {
      en: 'What might you see if you looked at yourself with a kinder story?',
      es: '¿Qué podrías ver si te miraras a través de una historia más amable?'
    }
  },
  flight: {
    id: 'dream-symbol-flight',
    symbol: 'flight',
    title: { en: 'Flight', es: 'El Vuelo' },
    interpretation: {
      en: 'Flight lifts an ordinary view into open sky, offering an image of distance, lightness, and a different angle on familiar ground.',
      es: 'El vuelo eleva una vista cotidiana hacia el cielo abierto y ofrece una imagen de distancia, ligereza y otra perspectiva del suelo conocido.'
    },
    question: {
      en: 'What would look different if you gave yourself a little more room to move?',
      es: '¿Qué se vería distinto si te dieras un poco más de espacio para moverte?'
    }
  },
  hourglass: {
    id: 'dream-symbol-hourglass',
    symbol: 'hourglass',
    title: { en: 'The Hourglass', es: 'El Reloj de Arena' },
    interpretation: {
      en: 'An hourglass makes passing time visible, grain by grain, and turns attention toward what feels worthy of the present moment.',
      es: 'Un reloj de arena vuelve visible el paso del tiempo, grano a grano, y dirige la atención hacia lo que merece el momento presente.'
    },
    question: {
      en: 'What would you choose to notice if you paused for one unhurried moment?',
      es: '¿Qué elegirías notar si hicieras una pausa sin prisa?'
    }
  },
  rose: {
    id: 'dream-symbol-rose',
    symbol: 'rose',
    title: { en: 'The Rose', es: 'La Rosa' },
    interpretation: {
      en: 'A rose holds softness and thorn in the same stem, an emblem of beauty that does not need to hide its boundaries.',
      es: 'Una rosa reúne suavidad y espinas en el mismo tallo: una imagen de belleza que no necesita ocultar sus límites.'
    },
    question: {
      en: 'Where in your life could tenderness and a clear boundary belong together?',
      es: '¿En qué lugar de tu vida podrían convivir la ternura y un límite claro?'
    }
  },
  ex: {
    id: 'dream-symbol-ex',
    symbol: 'ex',
    title: { en: 'The Former Lover', es: 'El Amor del Pasado' },
    interpretation: {
      en: 'A former lover can appear as a page from an earlier chapter, carrying memories, old versions of the self, or feelings worth observing without judgment.',
      es: 'Un amor del pasado puede aparecer como una página de otro capítulo: trae recuerdos, versiones anteriores de uno mismo o sentimientos que vale la pena mirar sin juzgar.'
    },
    question: {
      en: 'What from that chapter belongs in your story today, and what can remain on the page?',
      es: '¿Qué parte de aquel capítulo pertenece a tu historia de hoy y qué puede quedarse en la página?'
    }
  },
  forest: {
    id: 'dream-symbol-forest',
    symbol: 'forest',
    title: { en: 'The Forest', es: 'El Bosque' },
    interpretation: {
      en: 'A forest is a gathering of many paths and living voices, a place where wandering can become a way of listening closely.',
      es: 'Un bosque reúne muchos caminos y voces vivas; allí, perder el rumbo puede convertirse en una forma de escuchar con atención.'
    },
    question: {
      en: 'What small detail might guide you through a situation that feels unfamiliar?',
      es: '¿Qué pequeño detalle podría orientarte en una situación que todavía te resulta desconocida?'
    }
  },
  stars: {
    id: 'dream-symbol-stars',
    symbol: 'stars',
    title: { en: 'The Stars', es: 'Las Estrellas' },
    interpretation: {
      en: 'Stars make a map from distant points of light, inviting the imagination to connect separate moments into a pattern of its own.',
      es: 'Las estrellas trazan un mapa con puntos de luz lejanos e invitan a la imaginación a unir momentos distintos en un dibujo propio.'
    },
    question: {
      en: 'Which moments or people would you connect into a constellation of meaning?',
      es: '¿Qué momentos o personas unirías en una constelación llena de sentido?'
    }
  },
  staircase: {
    id: 'dream-symbol-staircase',
    symbol: 'staircase',
    title: { en: 'The Staircase', es: 'La Escalera' },
    interpretation: {
      en: 'A staircase turns a journey into a series of steps, each one holding its own view between where you began and where you might go.',
      es: 'Una escalera convierte el viaje en una serie de pasos; cada uno ofrece su propia vista entre el comienzo y los lugares posibles.'
    },
    question: {
      en: 'What is one small step you can recognize or appreciate right now?',
      es: '¿Qué pequeño paso puedes reconocer o agradecer en este momento?'
    }
  }
};

app.use(express.json({ limit: '10kb', strict: false }));

app.post('/api/interpret', (request, response) => {
  const body = request.body;

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return response.status(400).json({ error: 'Request body must be a JSON object.' });
  }

  if (!Object.prototype.hasOwnProperty.call(body, 'symbol')) {
    return response.status(400).json({ error: 'Symbol is required.' });
  }

  if (typeof body.symbol !== 'string') {
    return response.status(400).json({ error: 'Symbol must be a string.' });
  }

  if (body.symbol.length > 50) {
    return response.status(400).json({ error: 'Symbol must be 50 characters or fewer.' });
  }

  const symbol = body.symbol.trim().toLowerCase();
  if (!symbol) {
    return response.status(400).json({ error: 'Symbol cannot be empty.' });
  }

  if (!Object.prototype.hasOwnProperty.call(body, 'language')) {
    return response.status(400).json({ error: 'Language is required.' });
  }

  if (typeof body.language !== 'string') {
    return response.status(400).json({ error: 'Language must be a string.' });
  }

  if (!['en', 'es'].includes(body.language)) {
    return response.status(400).json({ error: 'Language must be "en" or "es".' });
  }

  const exhibit = interpretations[symbol];
  if (!exhibit) {
    return response.status(400).json({ error: `Unknown symbol: ${symbol}.` });
  }

  return response.json({
    id: exhibit.id,
    symbol: exhibit.symbol,
    title: exhibit.title[body.language],
    interpretation: exhibit.interpretation[body.language],
    question: exhibit.question[body.language]
  });
});

app.get('/api/hello', (request, response) => {
  response.json({ message: 'Hello from the server' });
});

app.use(express.static(path.join(__dirname, 'public')));

app.use((error, request, response, next) => {
  if (error.type === 'entity.too.large') {
    return response.status(413).json({ error: 'Request body must not exceed 10 KB.' });
  }

  if (error.type === 'entity.parse.failed') {
    return response.status(400).json({ error: 'Request body must contain valid JSON.' });
  }

  console.error(error);
  return response.status(500).json({ error: 'An unexpected server error occurred.' });
});

app.listen(port, () => {
  console.log(`Museum of Dreams is running at http://localhost:${port}`);
});