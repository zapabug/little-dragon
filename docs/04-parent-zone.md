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
| PAR-03 | Dropped 2026-12-29 (MIS-05): the readiness card. Still in the code. |
| PAR-04 | Progress (Zapa, 2026-12-29; not built, the code still shows mastery bars and bands): time played per game, most played first, napplets included. Built-in games with levels also show their level, 1 to 4, as how hard the game is now (BEH-04). No percentages or grades. |
| PAR-05 | Recent sessions: the last 7, newest first (date, minutes, rounds). The open session is included. |
| PAR-06 | Dragon companion toggle with a status line (docs/05). Off: what this device can run. On: the model's real state (loading, ready, or could not activate). |
| PAR-07 | Settings: language, age band, nickname (optional, max 20 characters, local only), sound on/off. |
| PAR-08 | Anonymous sharing toggle (off by default). When on, it previews the tags that would be sent. Nothing is sent (docs/06). |
| PAR-09 | Reset all data: the first tap arms it, the second tap erases everything saved (the storage key is written back with the defaults) and returns to onboarding. After onboarding the app opens on the home screen. |
| PAR-10 | Learn first (Zapa, 2026-12-29; not built): a parent toggle. While it is on, the games the parent chose are grayed out until the child has played a learning game. The parent picks what counts: one round or a full set (BEH-16). The parent also picks how long the games stay open afterwards: the rest of the day, or a set time. |
| PAR-11 | Each game has an on/off switch (not built). |
| PAR-12 | The 15-minute sleepy dragon (BEH-10) has an on/off switch (not built; today it is always on). |
