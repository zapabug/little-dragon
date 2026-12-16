# Little Dragon · Dragãozinho 🐉

**Aprender brincando / Learning through play** — a preschool app (ages 3–5) for
**pt-PT and en-CA** families. Three scored pillars (Reading, Math, Thinking
Skills) plus an unscored creative game. The child never sees a number: no
scores, no timers, no fail states — just a dragon, games, and stars. All the
mastery data lives in the **Parent Zone**, computed locally from play.

Built with **Vite + React**. No other runtime dependencies. The production
build is a static bundle you can deploy anywhere.

---

## Quick start

Requires Node 18+.

```bash
npm install
npm run dev      # local dev at http://localhost:5173
npm run build    # production build -> dist/
npm run preview  # serve the production build locally
```

A ready-made production build is already included in `dist/`.

## Deploying

The app is a pure static frontend — pick any static host:

- **Netlify**: drag the `dist/` folder onto app.netlify.com/drop, or set build
  command `npm run build`, publish directory `dist`.
- **Vercel**: import the repo, framework preset "Vite" (output `dist`).
- **Cloudflare Pages**: build command `npm run build`, output `dist`.
- **GitHub Pages**: works out of the box — `vite.config.js` already sets
  `base: './'` so the bundle works from a subpath.
- **Any CDN / nginx / Apache**: serve `dist/` over HTTPS.

> Use HTTPS in production: browsers expose speech-synthesis voices and audio
> only on secure contexts (localhost and https).

## What's inside

| Pillar | Game | Skill fed (local only) |
|---|---|---|
| Reading | Letter sounds (audio → tap the letter) | `read.letter` |
| Reading | Word builder (picture + syllables pt / letters en) | `read.word` |
| Math | Feed the dragon N treats (cardinality: stop at N) | `math.count` |
| Math | More or less (two groups, tap the bigger) | `math.moreless` |
| Thinking | Bead patterns (what comes next?) | `think.pattern` |
| Thinking | Odd one out (categories) | `think.odd` |
| Creative | Dress the dragon for the weather | *unscored, by design* |

### Design rules baked into the code

- **Wordless kid UI** — every prompt is spoken with the device's built-in
  speech engine (`speechSynthesis`, pt-PT / en-CA voice when available) and
  illustrated: words, treats and items with pictures generated locally
  (`tools/pics`, bundled as small WebP files), the dragon and the interface
  with inline SVG. No audio files; nothing is fetched at runtime.
- **Stealth assessment** — difficulty adapts per skill (levels 1–4, shown to the
  child only as four stones: a game is a set of 5 rounds; 4 clean rounds step up a level, 0–1 ease off). No quizzes, no test
  pages, nothing that looks like an IQ test.
- **Wind-down** — after 15 minutes of play the dragon gets sleepy and play
  pauses for the day; parents can grant +5 minutes via hold.
- **Parent gate** — the settings area is a 1.5 s press-and-hold, toddler-proof.

### Parent Zone

- Per-skill mastery (success rate over the last 8 rounds) shown as three warm
  bands — Building / Growing / Secure — never "below average".
- Readiness headline appears only after ≥3 recorded rounds (one lucky round
  proves nothing).
- Session history, language + age settings, optional local nickname.
- All data in `localStorage` under the key `little-dragon-v1`. No accounts, no
  analytics, no network calls at runtime.

### Anonymous benchmarking (drafted, not yet live)

`src/lib/benchmark.js` contains the draft event schema agreed for the
community averages layer: one Nostr-style event per finished session
(`kind: 3123`, tags `locale`, `age_band`, `app_ver`, `mode`), signed with a
**fresh throwaway keypair per event**, content holding only
`{skill, ok, ms, level}` per round. Consent is off by default and no relay is
configured — nothing can leave the device. When the write-gated relay ships,
aggregation stays client-side with median / trimmed means so outliers and
poisoned submissions can't skew cohort averages.

### Dragon companion (experimental local LLM)

The Parent Zone can switch on an on-device LLM ("dragon brain") that gives the
dragon a livelier voice (greetings, cheers) and picks small variations for the
next round — which word to build, how many treats to ask for. Two providers,
auto-detected, with graceful fallback to the scripted pools:

- **Chrome built-in AI** (`LanguageModel` / Gemini Nano) — stable on the web
  in Chrome 148, desktop platforms only for now (Windows/macOS/Linux/Chromebook
  Plus; Chrome for Android and iOS are not yet supported). Fully offline,
  nothing is sent to Google.
- **WebLLM over WebGPU** — the realistic phone path. Loaded lazily from a CDN
  only when a parent turns the feature on; downloads a small instruct model
  (~0.5B params, q4f16, roughly 400–700 MB, cached in the browser). WebGPU is
  default-on in Chrome for Android (since Chrome 121; Android 12+, Adreno/Mali)
  and ships in iOS Safari 26 (iPhone 11 / A13 and newer). Expect roughly
  5–20 tokens/s on recent mid-range phones — enough for short persona lines,
  which are generated while the child plays.

Guardrails are structural, not just prompt text: the model may only emit short
persona lines and round *parameters*, validated against the app's own
allowlists (word pool, count ranges); the deterministic engine still builds
every challenge. Any timeout (2.5 s), malformed JSON or out-of-range value
falls back to scripted lines. With the toggle off — the default — the app
makes zero model or network calls, and devices without WebGPU stay in
scripted mode automatically.

## Project structure

```
src/
  main.jsx            entry
  App.jsx             screens + 15-min wind-down overlay
  styles.css          design system (responsive, phone-first)
  lib/
    store.js          state + localStorage persistence + adaptive levels
    audio.js          WebAudio chimes + speechSynthesis voice prompts
    i18n.js           pt-PT / en-CA dictionaries (parent UI + spoken prompts)
    content.js        word/item/category pools per locale
    skills.js         skill map + mastery + bands
    games.js          game registry (pillar -> skill)
    benchmark.js      anonymous benchmark draft schema + consent gate
    dragonBrain.js    optional on-device LLM persona + challenge director
  components/         Dragon mascot, SVG icon set, confetti, hold-button
  screens/            Onboard, KidHome, ActivityPicker, ActivityShell, ParentZone
  games/              the 7 mini-games
```

## Roadmap ideas

- Share the reading games you liked — their mechanics slot in as new
  activities in `src/games/` + a registry entry in `src/lib/games.js`.
- Community relay + aggregation for the benchmark layer (consent-gated).
- PWA offline support, more words/patterns per level, ages 6–7 and 8–10 packs.
- Android/iOS packaging via Capacitor when the web version settles.
