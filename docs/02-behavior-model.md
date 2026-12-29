# 02 — Behavior model

All numbers below are INHERITED from v0.1.0 (see docs/00).

## Round loop

| ID | Rule |
| --- | --- |
| BEH-01 | A round succeeds (`ok`) only when the child got it right with no wrong tap. A wrong tap plays `tryAgain` and the round goes on; the child can always finish. |
| BEH-02 | On `onDone`, a scored game records one attempt `{ skill, ok, ms, level, taps }`, counts the round toward its set (BEH-16), adds 1 star and bumps the session round count. The creative game records no attempt and has no level: it adds 1 star and bumps the session round count (its rounds count as play time in the session history). |
| BEH-03 | After success the next round starts 1100 ms later, or 2000 ms later when the companion has a cheer to speak. After the last round of a set, the set ends instead (BEH-16). |

## Adaptive difficulty

| ID | Rule |
| --- | --- |
| BEH-04 | Each skill has a level from 1 to 4. It changes only when a set of 5 rounds ends: 4 or 5 clean rounds → up 1; 0 or 1 → down 1; otherwise it stays. (The 4-of-5 gate is from Zapa's research report; it replaces the round-by-round staircase, Zapa 2026-12-16.) |
| BEH-16 | A game is played in sets of 5 rounds. After the 5th round the set ends: the dragon celebrates and says "Conseguiste! Muito bem!" / "You did it! Well done!" (`setDone`) (plus "Novo desafio!" / "A new challenge!" after a level up), and a path of four stones shows the skill's level, lit up to the current one. The child taps ▶ for another set (at the new level) or ← to leave. While playing, small stones at the top show the level and the round dots of the set. The creative game also ends after 5 rounds, without stones. A set cut short (← or the wind-down overlay) is kept for that game until the session ends: coming back to the game, also after "A little longer", carries on with the rounds already played (a new round is drawn; the one cut short is not replayed). |
| BEH-05 | Starting level by age band: 3 → 1, 4 → 2, 5 → 3. A missing age band counts as 4. |

## Mastery and readiness (DROPPED)

Dropped by Zapa, 2026-12-29 (MIS-05). Still in the code until the change is built; levels (BEH-04) stay, as difficulty.

| ID | Rule |
| --- | --- |
| BEH-06 | Mastery of a skill is its success rate over its last 8 attempts; never played = no value. |
| BEH-07 | Bands: ≥ 0.8 Secure, ≥ 0.5 Growing, otherwise Building. |
| BEH-08 | The overall readiness line is the mean mastery of the played skills. It appears only once there are at least 3 attempts in total. |

## Sessions and wind-down

| ID | Rule |
| --- | --- |
| BEH-09 | A session opens when the app starts with a profile. A session left open for more than 3 hours is dropped, checked when the app starts and when it comes back to the foreground; a new one opens. |
| BEH-10 | At 15 minutes of open session the sleepy-dragon overlay covers every kid screen (home, picker, game) at that moment; an open game or picker closes under it. The Parent Zone is not covered. "Sleep" closes the session. Holding "A little longer" ("Mais um bocadinho") for 1.8 s gives 5 more minutes from the moment of the hold, in the same session (its start and rounds are kept), and play returns to the screen it left. "Sleep" then reloads the app, which opens a new session at once; a longer pause is parked for later (OPEN-03). |
| BEH-11 | Kept history: the last 30 finished sessions and the last 500 attempts. |

## Voice and sound

| ID | Rule |
| --- | --- |
| BEH-12 | `speak()` uses `speechSynthesis` at rate 0.85 and pitch 1.05. It picks a voice for the exact locale, then the closest one: for pt-PT a voice tagged plain `pt` (how espeak-ng tags European Portuguese), then any Portuguese voice **except Brazilian**; for en-CA, `en-US`, then any English. Plain voices come before espeak-ng's `+variant` voices. Voices that run on the device (`localService`) come first; a remote voice, which sends the text to a server, is used only when the device has no local voice for the language (MIS-04, OPEN-18). It cancels anything already being said. |
| BEH-13 | UI sounds (tap, good, tryAgain) are synthesized with WebAudio. Sound off mutes both sounds and voice. |
| BEH-14 | On the first round of a game the dragon greets with a scripted line. The game itself (and its own prompt) starts 0.8 s after the greet has been spoken, so the two never overlap; if the speech engine never reports the end, it starts after 4 s at most. Without speech (sound off, no engine) it starts after 0.8 s. |
| BEH-15 | While the voice reads a line, the piece being said lights up, never the whole line (Zapa, 2026-12-16: "highlight syllables as they sound, not the whole dragon greeting"): in pt-PT a syllable (written syllable rules, `syllables.js`), in en-CA a word (English syllable splits are too irregular to show a child). This covers the dragon's speech bubble and the nap line. Engines that report words (Android, Windows, macOS) move the highlight to the word being said; between those reports, and on engines that report none (espeak-ng on Linux), it steps on an estimate: 220 ms a syllable, plus 1.5 beats after . ! ? and 0.8 after , ; :; the pace is re-measured from every line read to its end. In the word builder the piece being said lights up (chip and filled slot), and the whole word row when the word is read; the sound-out lights each slot in turn (GAM-02). The letter game's cards never light up from the prompt: that would show the answer. Nothing lights up when no speech engine runs. |
