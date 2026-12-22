# Museum of Dreams

[Visit the museum](https://museum-of-dreams.vercel.app) · [GitHub repository](https://github.com/halfakiwi/museum-of-dreams) · [Testing report](TESTING.md)

**Author and sole group member** — Lineth Garach
**Course** — SDET 101, Fall 2026

Museum of Dreams is a bilingual digital art museum for people interested in dreams, imagination, and creative self-reflection. Visitors can explore a symbol through original artwork, read a short interpretation, and use a reflection question as a writing prompt.

## Inside the museum

- **Entrance** — Open the golden SVG gates and travel through a field of stars. The entrance plays once per tab session and can be reopened with **Replay Entrance** in the footer.
- **Gallery and lookup** — Browse 12 illustrated exhibits or look up a symbol by its English identifier. Each exhibit opens an interpretation and a reflection question. The interface displays lookup errors and lets visitors try again.
- **Favorites** — Select a heart to save an exhibit. The gallery, favorites collection, and counts stay in sync.
- **Dream journal** — Create, edit, cancel edits, and delete entries. Each entry has a title (up to 80 characters), a date, and a description (up to 2,000 characters) with a live counter. Entries appear newest dream date first.
- **Preferences** — Switch between English and Spanish or between Midnight Dreams and Daydreams. Changing either preference preserves in-progress journal text.
- **Atmosphere** — Floating stars, mouse stardust, button shimmer, ripples, favorite sparkles, and brief dialog fades complement the artwork.

## Run locally

Install Git, Node.js 18 or later, and npm. In a terminal, run the following commands.

```sh
git clone https://github.com/halfakiwi/museum-of-dreams.git
cd museum-of-dreams
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000). Stop the server with Ctrl+C. The start script runs `node server.js`. The default port is 3000 unless `PORT` is set. No API key or database is required.

The frontend uses HTML, CSS, vanilla JavaScript, and SVG in `public/`. Node.js and Express serve those files and the API from [server.js](server.js). The project uses GitHub for version control and Vercel for hosting.

## API

Run the examples with the local server running. The same paths are available on the deployed site.

### GET /api/hello

Checks that the Express server responds. No request body is required.

```sh
curl http://localhost:3000/api/hello
```

HTTP 200

```json
{"message":"Hello from the server"}
```

### POST /api/interpret

Send a JSON object with `Content-Type: application/json`. Both fields are required.

| Field | Accepted values |
| --- | --- |
| `symbol` | A nonempty string of up to 50 characters before trimming. The server trims whitespace and converts the identifier to lowercase. |
| `language` | Exactly `en` or `es`. This selects the language of the title, interpretation, and question. |

The identifiers in both languages are `moon`, `butterfly`, `ocean`, `door`, `mirror`, `flight`, `hourglass`, `rose`, `ex`, `forest`, `stars`, and `staircase`.

#### Valid request

```sh
curl http://localhost:3000/api/interpret \
  -H 'Content-Type: application/json' \
  -d '{"symbol":"moon","language":"en"}'
```

HTTP 200

```json
{
  "id": "dream-symbol-moon",
  "symbol": "moon",
  "title": "The Moon",
  "interpretation": "The moon carries a quiet lantern through the dark, inviting you to notice what glows softly at the edge of attention.",
  "question": "What quiet feeling or possibility would you like to give more room?"
}
```

#### Unknown symbol

```sh
curl http://localhost:3000/api/interpret \
  -H 'Content-Type: application/json' \
  -d '{"symbol":"comet","language":"en"}'
```

HTTP 400

```json
{"error":"Unknown symbol: comet."}
```

Malformed JSON, missing fields, invalid types, empty or oversized symbols, and unsupported languages also return HTTP 400 with an `error` message. A JSON body over 10 KB returns HTTP 413 with `{"error":"Request body must not exceed 10 KB."}`.

## Storage and privacy

**Journal entries are stored locally without encryption.** Anyone with access to the same browser profile may be able to read them. Avoid entering sensitive information. The app never sends journal entries to the server. The interpretation endpoint receives the requested symbol and language.

| Browser storage | What it remembers | Lifetime |
| --- | --- | --- |
| `localStorage` | Favorite exhibit IDs, journal entries, language, and theme | Survives refreshes and browser restarts while site data is available. |
| `sessionStorage` | Whether the visitor has entered the museum | Survives refreshes within the tab session. |

## Accessibility and layout

A skip link, visible focus indicators, labeled controls, keyboard-operated buttons, and native interpretation dialogs support keyboard navigation. The entrance moves focus to the homepage heading after entry. Responsive layouts adapt the gallery, forms, and controls to smaller screens. The site honors the system reduced-motion preference and skips continuous cursor effects for touch input.

## Known limitations

- Interpretations are fixed creative prompts for 12 symbols. The app does not generate personalized AI interpretations.
- Storage is specific to the browser profile and site. Localhost and Vercel have separate data. There is no account sync or server backup. Clearing site data removes saved entries, and blocked storage can prevent saving.
- Dialog exit fades depend on browser support for discrete CSS transitions. Some browsers close the dialog immediately.
