# 01 — Architecture

## Stack

- Vite 5 + React 18 (JS/JSX, no TypeScript). Runtime dependencies: `react`, `react-dom`, and for napplets (docs/08, loaded only when needed) `@kehto/shell` with its `@napplet/*` peers and `nostr-tools`.
- The output is a static bundle (`dist/`). `vite.config.js` sets `base: './'` so it works from any subpath.
- No backend. State lives in `localStorage`; the HTML of added games in IndexedDB (`little-dragon-games`).

## Module layout

| Path | Role |
| --- | --- |
| `src/App.jsx` | Screen switching and the wind-down overlay |
| `src/lib/store.js` | State, persistence, sessions, adaptive levels |
| `src/lib/games.js` | Game registry: id → pillar, skill, picker icon |
| `src/lib/learnFirst.js` | Which games are shown and which are gray (BEH-18, BEH-19) |
| `src/lib/useHelp.js` | Hints after a wrong tap (BEH-21) |
| `src/lib/useGrayTap.js` | What a tap on a gray game does (BEH-18) |
| `src/lib/usePlayClock.js` | Counts the time played per game (BEH-17) |
| `src/lib/content.js` | Word, item, colour and category pools; random helpers |
| `src/lib/i18n.js` | pt-PT and en-CA dictionaries (parent UI text and spoken prompts) |
| `src/lib/audio.js` | WebAudio UI sounds, voice clips and place sounds; `speechSynthesis` as the fallback (BEH-12) |
| `src/assets/voice.json` | Which line has which clip, and its length; written by `tools/voice` |
| `public/voice/`, `public/sounds/` | The clips (MP3), loaded when first needed |
| `src/lib/dragonBrain.js` | Optional on-device LLM companion (docs/05) |
| `src/lib/nappletHost.js` | Runs a napplet in its sandbox (NAP-01), the only file that uses `@kehto/shell` |
| `src/lib/catalog.js` | Listings, downloads and updates of napplets (NAP-10 to NAP-16) |
| `src/lib/gameFiles.js` | The HTML of napplets: built in (`public/napplets/`) or added (IndexedDB) |
| `src/lib/benchmark.js` | Draft anonymous benchmark schema (docs/06) |
| `src/lib/useTimeout.js` | `useTimeout()`: handler timers cleared on unmount (game completion, next round) |
| `src/screens/` | Onboard, KidHome, ActivityPicker, ActivityShell, NappletShell, ParentZone, FindGames |
| `src/games/` | The mini-games (docs/03); adding and taking away share `AddTake.jsx` |
| `src/components/` | Dragon mascot, `Icons.jsx` (SVG art, and the generated pictures from `src/assets/pics/` by icon name), Confetti, HoldButton, LevelPath (level stones and set dots, BEH-16) |
| `src/styles.css` | The single global stylesheet; design tokens in `:root` |

## Navigation

There is no router. `App.jsx` keeps a `screen` object: `home` | `picker` (with a pillar) | `activity`
(with a game id) | `parent`. With no `profile` in state, it shows `Onboard`.

## State

`store.js` holds one module-level state object, read in React with `useApp()` (`useSyncExternalStore`) and
outside React with `getState()`. Every `setPatch` writes the whole state to `localStorage['little-dragon-v1']`.
When storage fails, the app keeps running in memory.

State shape: `profile { locale, ageBand, nickname, createdAt }`, `attempts[] { ts, skill, ok, ms, level, taps }`,
`levels { skill → 1..4 }`, `stars`, `sessions[] { start, end, rounds }`, `openSession { start, rounds, capAt, lastAt }`,
`shareAnonymous`, `soundOn`, `companion { enabled, provider }`, `playTime { total { game → ms }, days { YYYY-MM-DD → { game → ms } } }`,
`gamesOff[]`, `learnFirst { on, games[], unlock: "set" | "round" | "time", minutes, openFor: "day" | minutes }`, `earnedAt` (when a learning
game last opened the waiting games), `learned { day, ms }` (learning time toward the next opening), `windDownOn`, `added { game id → { title, description, author, d, hash, createdAt, picture } }`
(games a parent added; the id is `author:d`),
`fullScreen[]` (napplets that open without the bar, NAP-17). A napplet's saves are `napplet-state:*` keys beside the app's own.

On load, saved state is shallow-merged over the defaults. A new top-level key picks up its default; a new
field inside `profile`, `companion`, `learnFirst` or `playTime` does not.

## The round loop and the game contract

`ActivityShell` wraps every game and owns everything except the game's own logic:

- It renders `<Game key={round} locale t level override onDone />`. Each round is a fresh mount, and the
  game builds its round once with `useState(() => makeRound(...))`.
- The game calls `onDone(ok, { taps })` exactly once, and never after it unmounts: a delayed `onDone` goes
  through `useTimeout()`. The shell records the attempt, adapts the level,
  adds a star, celebrates and starts the next round (docs/02). Games never touch the store.
- `override` is the companion's validated tweak for this round, or `null` (docs/05).

Adding a game takes five changes: the component in `src/games/`, an entry in `GAMES` (`games.js`), an entry
in `GAME_COMPONENTS` (`ActivityShell.jsx`), and, if it has levels, a `skill` in its `GAMES` entry plus a
`skillNames` label (without levels: a `name` plus an `a11y` label) in both dicts in `i18n.js`. Interface art goes into the `ART` map in `Icons.jsx`. A picture for a
word, treat or item is generated with `tools/pics` (see its README) as `src/assets/pics/<name>.webp`: `Icon` shows
the picture for a name that has one, and the SVG otherwise (`drawn` forces the SVG).

## i18n

`i18n.js` has two parallel dicts that must keep identical keys. Some values are functions (`countSentence`,
`roundsLabel`), arrays (`numbers`, `letters`) or an object of arrays (`dragonLines { greet, cheer }`). `dict()` falls back to pt-PT, which is also
the default before onboarding. Word pools live in `content.js`: pt-PT words carry syllables, en-CA words
are spelled letter by letter. Screen-reader labels in the kid screens come from `t.a11y` (and `skillNames`) and
never carry a number (the numeral buttons of adding and taking away read as themselves); the level stones are hidden from screen readers.

## Data kept in two places (keep in sync)

- `COUNT_RANGE` in `dragonBrain.js` must equal `LEVEL_RANGE` in `games/CountFeed.jsx`.
- `APP_VER` in `benchmark.js` must equal `version` in `package.json`.
- A spoken line that is new or changed needs its clip: run `tools/voice` again (its README). Without it the device's
  voice speaks that line.
