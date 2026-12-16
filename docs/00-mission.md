# 00 — Mission

> **Baseline note (2026-12-15).** This spec was written from the code and README of v0.1.0 as it was
> received from another author. Every mechanic and number in `docs/` is **INHERITED**: it stands until a
> device test says otherwise. From here on, changes go into these docs first, and the code follows.

## What

Little Dragon / Dragãozinho is a learning-through-play web app for preschoolers (ages 3–5), in
European Portuguese (pt-PT) and Canadian English (en-CA). There are three scored pillars (Reading, Math,
Thinking Skills) and one unscored creative game. A dragon mascot hosts everything.

## Who

- **The child** plays. They see a dragon, games and stars, and never see a test.
- **The parent** sets things up and reads progress in the Parent Zone, behind a gate.

## Guiding principles

| ID | Principle |
| --- | --- |
| MIS-01 | The child never sees a number: no scores, no timers, no fail states. A wrong tap gets a soft sound and the child tries again. Two exceptions: the star total on the home screen, which works like a level (Zapa, 2026-12-15), and numerals in the math games, where reading numbers is part of the skill (Zapa, 2026-12-16). |
| MIS-02 | Wordless kid UI. Every kid-facing prompt is spoken by the device's speech engine and illustrated: words, treats and items with pictures generated locally (FLUX.2 Klein 4B, Apache-2.0; `tools/pics`) and bundled with the app as small WebP files (Zapa, 2026-12-16: "generate, but not the sticker style"); the dragon, the dress-up game and the interface with inline SVG. Written words appear only where they serve the learning: letters and syllables in the games, and the dragon's speech bubble, which shows the line it speaks (Zapa, 2026-12-15: the app is about letters and phonics). Nothing is fetched at runtime, and the app ships no audio files. |
| MIS-03 | Stealth assessment. Nothing looks like a quiz, a test page or an IQ test, and there are no scores. Difficulty adapts per skill; the child sees it only as a path of four stones (Zapa, 2026-12-16: games must complete and show levels). |
| MIS-04 | Local only. Mastery is computed on the device from play. No accounts, no analytics, no network calls at runtime, except the opt-in companion: its code import and its model download (docs/05, HF-02). |
| MIS-05 | Parent-facing language is warm. Progress shows as bands (Building / Growing / Secure), never as ranks or "below average". |
| MIS-06 | Play time is capped. After 15 minutes the dragon gets sleepy and play pauses; a parent can grant 5 more minutes. |
| MIS-07 | The parent area is toddler-proof: you enter by press-and-hold, not by tapping. |
