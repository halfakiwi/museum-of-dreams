# Museum of Dreams testing report

Lineth Garach · SDET 101 · Fall 2026

**32 cases · 32 passed · 0 failed · 0 pending**

The final checks used application revision `4bf35a2`. Each row counts once, including rows that group multiple inputs or manual retests. The deployed manual results come from the developer’s development sessions. They were not rerun through browser automation for this report.

## Local automated HTTP tests

Node.js 26.15.1 ran the repository’s Express app on a temporary loopback port. A one-time Node script sent HTTP requests with fetch and checked responses using strict assertions. The script is not a packaged test suite. To repeat the cases, start the app following the [README](README.md) and use its JSON request examples. Unless specified, send POST requests to `/api/interpret` with language `en`.

| ID | Feature | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| T01 | Server health | GET `/api/hello`. | Return a JSON greeting. | Received `{"message":"Hello from the server"}`. | Pass |
| T02 | Gallery inventory | GET the homepage and extract the exhibit identifiers. | Find 12 unique symbols. | Found 12 distinct identifiers. | Pass |
| T03 | Bilingual catalog | POST every T02 symbol once in English and once in Spanish. Compare each pair. | All 24 return 200, matching symbols, stable IDs and distinct nonempty localized fields. | 24/24 passed for title, interpretation and question. Moon returned The Moon and La Luna. | Pass |
| T04 | Unknown symbol | Send `comet`. | Reject unknown identifiers. | 400, `Unknown symbol: comet.` | Pass |
| T05 | Empty input | Send an empty string, then two spaces. | Reject both. | Both returned 400, `Symbol cannot be empty.` | Pass |
| T06 | Symbol length | Send 51 letters. | Reject more than 50 characters. | 400, `Symbol must be 50 characters or fewer.` | Pass |
| T07 | Request size | Send a symbol containing 11,000 letters. | Reject the body at the 10 KB limit. | 413, `Request body must not exceed 10 KB.` | Pass |
| T08 | Malformed JSON | Send a lone opening brace as JSON. | Return a parsing error. | 400, `Request body must contain valid JSON.` | Pass |
| T09 | Invalid types | Send an array as the body, then a numeric symbol of 42. | Require an object and a string symbol. | Both returned 400 with the respective object and string errors. | Pass |
| T10 | Required fields | Send `{}`, then only a moon symbol. | Identify the first missing field. | 400 for missing symbol, then 400 for missing language. | Pass |
| T11 | Unsupported language | Send moon with `fr`. | Accept only en or es. | 400, `Language must be "en" or "es".` | Pass |
| T12 | Recovery and normalization | After the errors, send `" MOON "` in English. | Trim, lowercase and return a valid exhibit. | 200, The Moon. | Pass |

T03 covered moon, butterfly, ocean, door, mirror, flight, hourglass, rose, ex, forest, stars, and staircase. These checks compared response structure and language differences. They did not assess translation quality or click through the gallery.

## Public HTTP checks

These command-line requests checked public resources without a browser session.

| ID | Feature | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| T13 | Public repository | Request the [GitHub repository](https://github.com/halfakiwi/museum-of-dreams) and follow redirects. | Repository URL responds successfully. | HTTP 200 at the supplied URL. | Pass |
| T14 | Deployment | Fetch the [Vercel homepage](https://museum-of-dreams.vercel.app) and [hello route](https://museum-of-dreams.vercel.app/api/hello). | Museum HTML and JSON greeting. | Found The Museum of Dreams title, all 12 exhibit identifiers and the expected server greeting. | Pass |

## Deployed-site manual tests

The developer reported the following results on [the deployed museum](https://museum-of-dreams.vercel.app). Steps summarize how to repeat each workflow. Use fictional journal text and a separate test profile for storage checks.

| ID | Feature | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| T15 | Language lookup | Look up moon in English and ex in Spanish. | Show each interpretation in the selected language. | Both lookups returned the correct language. | Pass |
| T16 | Error recovery | Try comet, submit an empty symbol, then retry a valid lookup. | Show errors and allow a successful retry. | Unknown and empty errors appeared. Valid lookup recovered. | Pass |
| T17 | Favorite synchronization | Add a gallery heart, inspect favorites, then remove it there. | Both views reflect the change. | Adding and removing synchronized the two views. | Pass |
| T18 | Favorite persistence | Save a favorite and refresh. | Saved selection remains. | Favorite persisted. | Pass |
| T19 | Heart contrast | Inspect selected and unselected hearts in both themes and check hover. | Hearts remain visible in each state. | All five visibility retests passed after the gold stroke fix. | Pass |
| T20 | Journal creation and order | Save entries with different dates and refresh. | Newest date first, both entries retained. | Creation, ordering and persistence passed. | Pass |
| T21 | Journal editing | Edit and save an entry. Start another change and cancel. | Keep the saved change and discard the canceled one. | Editing and cancellation worked. | Pass |
| T22 | Journal deletion | Delete a saved test entry and inspect the list. | Remove the selected entry. | Deletion succeeded. | Pass |
| T23 | Journal validation | Try incomplete fields and type in the description while watching its counter. | Block invalid saves and update the counter. | Validation and character counter passed. Exact boundaries are tracked in T32. | Pass |
| T24 | Failed journal write | With the patched script loaded, simulate a storage write failure and try saving. | Display an error and preserve stored data. | After reloading the script, the error appeared and stored data stayed intact. | Pass |
| T25 | Language and theme | Switch EN/ES and Midnight Dreams/Daydreams, observe transitions and reload. | Update the interface and remember both settings. | Switching and persistence passed for both preferences. | Pass |
| T26 | Unsaved edits | While editing a journal entry, switch language and theme. | Preserve the current draft. | Unsaved edits remained in the form. | Pass |
| T27 | Entrance and replay | Enter in a fresh session, observe gates and flight, refresh, then replay from the footer. Check localization and existing features. | Reveal the homepage, skip on refresh and allow replay. | All 12 entrance checks passed, including animation, replay, refresh and localization. | Pass |
| T28 | Magical interactions | Move the mouse, activate primary buttons, add a favorite and open and close an interpretation. Repeat across themes and languages. | Show subtle effects while controls still work. | All 12 interaction checks passed, including particles, buttons, favorite sparkles, dialog transitions and existing functionality. | Pass |
| T29 | Mobile layout | Use the entrance, favorites, journal and interactions on mobile. | Controls and content remain usable on a narrow screen. | Mobile checks passed for all four areas. | Pass |
| T30 | Keyboard controls | Navigate with Tab and activate the entrance, favorites and preference controls by keyboard. | Reach and operate controls without a mouse. | Developer verified keyboard navigation and activation in these workflows. | Pass |

## Final deployed-site manual tests

| ID | Feature | Steps | Expected result | Actual result | Status |
| --- | --- | --- | --- | --- | --- |
| T31 | Gallery dialogs and reduced motion | Enable Reduce Motion on macOS, replay the entrance and move the mouse. Open all 12 exhibits by keyboard and close each dialog with Escape. | Skip intense camera movement and cursor particles. Return keyboard focus after each dialog closes. | Replay skipped intense camera movement and cursor particles were disabled. All 12 dialogs opened by keyboard, closed with Escape and returned focus appropriately. | Pass |
| T32 | Journal limits | Enter a fictional 80-character title and 2,000-character description. Try adding more characters, save at the limits and delete the entry. | Accept both exact limits and prevent saving excess characters. | The entry saved at exactly 80 and 2,000 characters. Additional characters were prevented or rejected. The fictional entry was deleted. | Pass |

## Issues, fixes and retests

- **Initial HTTP 404 (T01)** — A stale Node process served the wrong app. Restarting the correct server resolved the 404. The final greeting check passed.
- **Search tooling** — The `rg` command was unavailable. Using `grep` successfully located the source text.
- **Invisible hearts (T19)** — In light mode, unselected heart strokes inherited the purple button background color. [Commit 9d911f8](https://github.com/halfakiwi/museum-of-dreams/commit/9d911f8) changed the default heart color to gold. All five manual retests passed.
- **Storage simulation (T24)** — The first attempt used stale JavaScript. Reloading the patched script produced the expected error without changing stored data.
- **Browser automation (T19, T30)** — Keyboard events and hover actions were unreliable in automation. The developer verified the applicable interactions manually.
- **Development handoff** — Copilot reached its monthly credit limit during Step 12. Work continued in the OpenAI Codex extension with the uncommitted entrance changes preserved. The developer subsequently passed all 12 entrance checks.

## Known limitations

Interpretations are fixed. Browser storage is local and unencrypted. Dialog exit animation support varies by browser. Manual results describe the tested environments and do not establish compatibility with every device or browser.
