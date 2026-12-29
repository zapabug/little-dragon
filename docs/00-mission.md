# 00 — Mission

> **Baseline note (2026-12-15).** This spec was written from the code and README of v0.1.0 as it was
> received from another author. Every mechanic and number in `docs/` is **INHERITED**: it stands until a
> device test says otherwise. From here on, changes go into these docs first, and the code follows.

## What

Little Dragon / Dragãozinho is a learning-through-play web app for preschoolers (ages 3–5), in
European Portuguese (pt-PT) and Canadian English (en-CA). There are three scored pillars (Reading, Math,
Thinking Skills) and one unscored creative game. A dragon mascot hosts everything. Next to the built-in
games, a parent can add napplets (`feat-napplet-games.md`, not built yet).

## Why

Ad-filled kids' games stop the fun and trick kids into downloading ten more. Little Dragon gives them
learning games that are really fun, with nothing in the way, and a parent knows the kid is playing. It is
step two after BabyFort, a home screen with only the apps a parent chose, a PIN and daily time limits.
Little Dragon doesn't rebuild those locks or limits, and it also works without BabyFort.

## Who

- **The child** plays. They see a dragon, games and stars.
- **The parent** sets things up and sees which games get played in the Parent Zone, behind a gate.

## Rules

Zapa's rules, 2026-12-29. They replace the principles that came with the received code (no scores, no fail
states, wordless screens, nothing over the network), which were the previous author's guidelines.

| ID | Rule |
| --- | --- |
| MIS-01 | Games can have scores, winners, losers and negative scores. Each game sets its own. |
| MIS-02 | Games may use written words, menus and cards; areas and games show their name under the picture (Zapa, 2026-12-29). The built-in games also speak every prompt, because their players can't read yet, with a voice generated locally and shipped as clips (`tools/voice`), and use pictures generated locally (`tools/pics`) and inline SVG. |
| MIS-03 | No ads, pop-ups, chat, profiles or feeds. Not a full Nostr client. |
| MIS-04 | Games run on the device, offline, with no account. The app goes online only for what a parent chose in the parent view: finding and downloading games, publishing ratings, the optional parent login, internet play, and the companion (docs/05, HF-02). |
| MIS-05 | No grading. No mastery scores, bands or readiness line, for the child or the parent. Progress in the parent view means which games the child plays and for how long (Zapa, 2026-12-29). The parent can also see each game's level, meaning how hard the game is now, not how good the child is. Scores inside a game (MIS-01) are part of that game. |
| MIS-06 | Daily time limits are BabyFort's job. It controls the whole device: when time is up the app is not closed, it becomes unavailable and the child can't navigate back to it. The built-in 15-minute wind-down (BEH-10) becomes a parent setting (PAR-12). |
| MIS-07 | The parent view opens by press-and-hold, not by a tap. |
| MIS-08 | Nothing a child taps leaves the app or installs anything. |
| MIS-09 | Only a parent publishes, from the parent view. A child can propose (for example a rating); the proposal stays on the device until a parent publishes it. The app never remembers a login: every publish needs a fresh approval in Amber, so a child in the parent view can't publish either (NAP-20; Zapa, 2026-12-29). |
| MIS-10 | Learn first, if the parent wants it: a parent toggle keeps chosen games grayed out until the child has played a learning game (PAR-10). |
| MIS-11 | The parent decides. Where families may want different things, the app gives the parent a setting instead of deciding for them (Zapa, 2026-12-29). |
