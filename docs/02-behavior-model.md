# 02 — Behavior model

Numbers without a date or a note come from v0.1.0 (see docs/00).

## Round loop

| ID | Rule |
| --- | --- |
| BEH-01 | A round succeeds (`ok`) only when the child got it right with no wrong tap. A wrong tap plays `tryAgain`, gives a hint (BEH-21) and the round goes on; the child can always finish. |
| BEH-02 | On `onDone`, a scored game records one attempt `{ skill, ok, ms, level, taps }` (kept on the device and shown to no one; only the draft in docs/06 would use it), counts the round toward its set (BEH-16), adds 1 star and bumps the session round count. The creative game records no attempt and has no level: it adds 1 star and bumps the session round count (its rounds count as play time in the session history). |
| BEH-03 | After success the next round starts 1100 ms later, or 2000 ms later when the companion has a cheer to speak. After the last round of a set, the set ends instead (BEH-16). |

## Adaptive difficulty

| ID | Rule |
| --- | --- |
| BEH-04 | Each skill has a level from 1 to 4. It changes only when a set of 5 rounds ends: 4 or 5 clean rounds → up 1; 0 or 1 → down 1; otherwise it stays. (The 4-of-5 gate is from Zapa's research report; it replaces the round-by-round staircase, Zapa 2026-12-16.) |
| BEH-16 | A game is played in sets of 5 rounds. After the 5th round the set ends: the dragon celebrates and says "Conseguiste! Muito bem!" / "You did it! Well done!" (`setDone`) (plus "Novo desafio!" / "A new challenge!" after a level up), and a path of four stones shows the skill's level, lit up to the current one. The child taps ▶ for another set (at the new level) or ← to leave. While playing, small stones at the top show the level and the round dots of the set. The creative game also ends after 5 rounds, without stones. A set cut short (← or the wind-down overlay) is kept for that game until the session ends: coming back to the game, also after "A little longer", carries on with the rounds already played (a new round is drawn; the one cut short is not replayed). |
| BEH-20 | A set feels like a wave (Zapa, 2026-12-29: "it gets harder and a bit easy before getting harder again"). In a game with levels the 5 rounds run at: one level easier, the level, the level, one level easier (a breather), one level harder; always between 1 and 4. The stones keep showing the skill's level, and BEH-04 counts all 5 rounds. After a level up the next set therefore starts at the level the child just mastered. |
| BEH-21 | Hints teach; a round can't be passed by tapping everything (Zapa, 2026-12-29: "learning by play, not just guessing until passing"). After a wrong tap the choices wait (at least 1 s; in feed the dragon only the dragon waits, the treats don't, GAM-03) while the game shows how to find the answer: letters and first sound say what was tapped and what to look for; word builder says the tapped piece, the word and the piece to find; odd one out names each picture; more or less counts each group; adding and taking away count the treats; feed the dragon counts the plate; beads read the row aloud with each repeat in its own band. From the second miss the right answer is pointed out, and the child taps it. Such a round counts as a miss (BEH-01). |
| BEH-05 | Starting level by age band: 3 → 1, 4 → 2, 5 → 3. A missing age band counts as 4. |

## Time played and learn first

BEH-06, -07 and -08 (mastery, bands, readiness) were dropped by Zapa, 2026-12-29 (MIS-05).

| ID | Rule |
| --- | --- |
| BEH-17 | Time played is counted per game while the game is open, the app is visible and the child has touched the screen in the last 60 seconds (in a napplet: while it is visible, NAP-06). It is saved every 10 seconds, and when the game closes or the app is hidden. Kept: an all-time total per game, and the time per day for the last 7 days. |
| BEH-18 | Learn first (off by default, PAR-10). The games the parent chose are grayed out until the child has played a learning game: a game with a skill that is switched on and not itself one of the waiting games. One finished round, one finished set, or a number of minutes of learning opens them, as the parent chose. The minutes add up over all learning games of the same day, counted as in BEH-17 (so an idle screen doesn't count); once they are full the games open and the count starts again (Zapa, 2026-12-29: "play learning games for 10m to unlock napplets"). They stay open for the rest of the day (local midnight) or for the chosen minutes, and playing a learning game again starts that time again. Tapping a gray game or a gray area plays `tryAgain` and shakes it, and the dragon's voice says "Primeiro, joga um jogo de aprender!" / "First, play a learning game!". An area on the home screen is gray when all its games are. When the games open, the end-of-set line adds "Os outros jogos já abriram!" / "The other games are open now!". A game being played when the time runs out is not closed: the child finishes the set, and then ▶ is gray. Switching learn first on always starts closed. |
| BEH-19 | A game the parent switched off is not shown (PAR-11). An area with no games left is not shown on the home screen. |

## Sessions and wind-down

| ID | Rule |
| --- | --- |
| BEH-09 | A session opens when the app starts with a profile. A session closes at "Sleep", or when it was opened more than 3 hours ago, checked when the app starts and when it comes back to the foreground; a new one opens. A closed session is kept in the history if a round was played in it, or at least a minute of any game (a napplet has no rounds), and it ends at the last moment of play (BEH-17), not when the app was left. |
| BEH-10 | While the parent has it switched on (PAR-12): at 15 minutes of open session the sleepy-dragon overlay covers the home screen and the picker at that moment. It never cuts a game in half (Zapa, 2026-12-29): during a set it waits until the 5 rounds are played, and comes 6 s after the end screen, or when the child taps ▶ or ←. A napplet has no sets: NAP-07. The Parent Zone is not covered. "Sleep" closes the session. Holding "A little longer" ("Mais um bocadinho") for 1.8 s gives 5 more minutes from the moment of the hold, in the same session (its start and rounds are kept), and play returns to the screen it left: after a set, the same game with a new set. "Sleep" then reloads the app, which opens a new session at once; a longer pause is parked for later (OPEN-03). |
| BEH-11 | Kept history: the last 30 finished sessions and the last 500 attempts. |

## Voice and sound

| ID | Rule |
| --- | --- |
| BEH-12 | Voice (Zapa, 2026-12-29: a genuine-sounding voice). Everything the app says itself is a clip made on jester (`tools/voice`): a European Portuguese voice for pt-PT, an English one for en-CA. So every device sounds the same and nothing depends on its voices. `speak()` plays the clip for a line; a new line stops the one before. Only a line without a clip (the companion's cheer) or a clip that fails to load uses the device's `speechSynthesis`, at rate 0.85 and pitch 1.05: It picks a voice for the exact locale, then the closest one: for pt-PT a voice tagged plain `pt` (how espeak-ng tags European Portuguese), then any Portuguese voice **except Brazilian**; for en-CA, `en-US`, then any English. Plain voices come before espeak-ng's `+variant` voices. Voices that run on the device (`localService`) come first; a remote voice, which sends the text to a server, is used only when the device has no local voice for the language (MIS-04, OPEN-18). The voice list is asked for when the app starts, because it loads in the background. With no fitting voice the browser picks one itself (OPEN-18). It cancels anything already being said. |
| BEH-13 | UI sounds (tap, good, tryAgain) are synthesized with WebAudio. The five place sounds of GAM-07 are clips made by `tools/sounds`. Sound off mutes sounds and voice. |
| BEH-14 | On the first round of a game the dragon greets with a scripted line. The game itself (and its own prompt) starts 0.8 s after the greet has been spoken, so the two never overlap; if the speech engine never reports the end, it starts after 4 s at most. Without speech (sound off, no engine) it starts after 0.8 s. |
| BEH-15 | While the voice reads a line, the piece being said lights up, never the whole line (Zapa, 2026-12-16: "highlight syllables as they sound, not the whole dragon greeting"): in pt-PT a syllable (written syllable rules, `syllables.js`), in en-CA a word (English syllable splits are too irregular to show a child). This covers the dragon's speech bubble and the nap line. Engines that report words (Android, Windows, macOS) move the highlight to the word being said; between those reports, and on engines that report none (espeak-ng on Linux), it steps on an estimate: 220 ms a syllable, plus 1.5 beats after . ! ? and 0.8 after , ; :; the pace is re-measured from every line read to its end. In the word builder the piece being said lights up (chip and filled slot), and the whole word row when the word is read; the sound-out lights each slot in turn (GAM-02). The letter game's cards never light up from the prompt: that would show the answer. With a clip the pace is exact on average: the pieces share the clip's real length. Nothing lights up when nothing is heard. |
