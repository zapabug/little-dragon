# 04 — Onboarding and Parent Zone

## Onboarding

| ID | Rule |
| --- | --- |
| PAR-01 | First run asks for the language (pt-PT default, or en-CA) and the child's age band (3, 4 or 5; default 4), then creates the profile. Shows "Everything stays on this device". |

## Gate

| ID | Rule |
| --- | --- |
| PAR-02 | The home screen has a gear in the corner: a 1.5 s press-and-hold opens the gate screen. The gate screen asks for a second hold of 1.6 s. Releasing early cancels. There is no PIN. |

## Dashboard

| ID | Rule |
| --- | --- |
| PAR-03 | Top line: "Parent Zone", with the nickname when there is one. The readiness card is gone (MIS-05). |
| PAR-04 | Time per game: each game with the time played (BEH-17), most played first, for the last 7 days (today included) or for all time. The bar compares each game with the most played one. A game with levels also shows its level, 1 to 4, with a note that it says how hard the game is now and is not a grade. Under a minute reads "less than 1 min"; never played in that period reads "not played". No percentages or grades. |
| PAR-05 | Recent sessions: the last 7, newest first (date, minutes, rounds). The open session is included by the same rule as BEH-09. A session with only napplets shows no rounds. Minutes run from the start to the last moment of play. |
| PAR-06 | Dragon companion toggle with a status line (docs/05). Off: what this device can run. On: the model's real state (loading, ready, or could not activate). |
| PAR-07 | Settings: language, age band, nickname (optional, max 20 characters, local only), sound on/off, sleepy dragon on/off (PAR-12). |
| PAR-08 | Anonymous sharing toggle (off by default). When on, it previews the tags that would be sent. Nothing is sent (docs/06). |
| PAR-09 | Reset all data: the first tap arms it, the second tap erases everything saved (the storage key is written back with the defaults) and returns to onboarding. After onboarding the app opens on the home screen. |
| PAR-10 | Learn first (BEH-18): an on/off switch, off by default. When it is on, the parent picks which games wait (at first: dress the dragon, Duck Duck Duel and Winnie Golf), what opens them (one round, a full set, or 5, 10, 15 or 20 minutes of learning with the minutes so far today shown; at first a set, and 10 minutes when time is chosen) and how long they stay open (the rest of the day, 15, 30 or 60 minutes, at first the day). If no game waits, or no learning game is left to open them, a line says so and nothing is grayed out. |
| PAR-11 | Each game has an on/off switch, on by default. A game that is off is not shown to the child; its time stays in the list. |
| PAR-13 | More games: find, add, update and remove napplets (docs/08). |
| PAR-12 | The sleepy dragon (BEH-10) has an on/off switch, on by default. Switching it on gives a fresh 15 minutes. |
