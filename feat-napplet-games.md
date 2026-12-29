# Feat: Napplet games, found and added from the Parent Zone (PROPOSED)

**Status: the games and the catalog are specced in `docs/08-more-games.md` (2026-12-29), which wins over this file.
Ratings, login and playing together are still PROPOSED here.** This is the result of a `/vibe-therapist` session with Zapa on
2026-12-16, updated with his decisions of 2026-12-29. `/vibe-feat` turns it into a spec before anything is built.

## The idea

Little Dragon stays the frame: home screen, dragon, voice, wind-down, Parent Zone, and the built-in games.
New games are NIP-5D napplets, Zapa's own or by other makers.

1. In the Parent Zone, a parent searches the full napplet listings and sees each game's title, icon and description.
2. The parent downloads a game. The file is checked against the hash in its manifest and kept on the device.
3. The game shows up in the child's picker and plays offline.
4. When a parent opens the Parent Zone, the app checks for new versions. A new version needs the parent's OK.

Zapa, 2026-12-16: "making games downloadable and searchable in parent view".

## Decided with Zapa

| Question | Answer |
| --- | --- |
| Which games a parent can find | The full napplet listings, not only those tagged `little-dragon` (2026-12-29). The parent sees the title, icon and description before downloading. That choice is the gate. |
| When the app goes online | Only for what a parent chose in the Parent Zone: catalog search, download, the update check when it opens, publishing ratings, the optional login, and internet play if the parent allows it. |
| Game rules | Napplets can have scores, winners, losers, negative scores and written menus. Nothing is cut down to fit (2026-12-29). |
| Progress | Time played per game, in the parent view. No grading (2026-12-29). |
| Learn first | A parent toggle grays out chosen games until a learning game or set has been played (docs/04 PAR-10, 2026-12-29). |
| Publishing | Only a parent publishes, from the Parent Zone. A child can propose; the proposal waits on the device for the parent (2026-12-29). |
| The built-in games | They stay built in, together with Zapa's own games. A parent can switch each one off (2026-12-29). |
| Number Pods' moves and cogs | Stats for the parent viewer, which needs its own spec (see `feat-skill-check.md`). |

## Pieces

| Piece | State | Feasibility | Notes |
| --- | --- | --- | --- |
| Shell: run a napplet in an iframe that may only run scripts, with back, wind-down and storage | known | work | `@kehto/shell` 0.39 + `@kehto/runtime` 0.32 (MIT, github.com/kehto/web). New runtime dependencies need Zapa's OK. |
| Catalog search | known | work | All kind 35129 manifests on `wss://relay.napplet.soy` and mirrors. Match against title, description and topics. |
| Download and check | known | work | The HTML comes from Blossom, and its sha256 must equal the manifest's `x` tag. `@soytec/protocol` 0.38 (MIT) checks manifests. |
| Keep on device, show in the picker, remove | known | easy | Stored in IndexedDB. The icon comes from the manifest. |
| Update check | known | work | A new hash is shown to the parent, and the parent's OK replaces the old version. |
| Progress for the parent viewer | fuzzy | work | No standard message reports a round. The shell owns each game's storage, so it can read an agreed key such as `progress`. That is a convention, not a protocol. |
| Number Pods as the first napplet | built | easy | Already a napplet in `~/Work/napplets/number-pods`, ten rooms. |
| Language and age in the catalog | fuzzy | easy | Topic tags such as `t=pt-PT` and `t=age-4`. |

## Prior art

- **soyli 0.34.0, Zapa's napplet workflow:** `~/Work/napplets/duck-duel` and `winniegolf`. `soyli build` produces one
  inlined `index.html`; `soyli dev` previews inside the napplet.soy sandbox; `soyli publish` signs a kind-35129
  manifest whose `x` tag is the HTML's sha256. There are conformance tests too. The spec is the dskvr NIP-5D draft
  at `4d0fb2e`.
- **NIP-5D rules that suit a kids' app:**
  - a napplet gets no network (CSP `connect-src 'none'`);
  - it runs with `sandbox="allow-scripts"` and no `allow-same-origin`, so it has no origin and no localStorage
    of its own;
  - every capability comes from the shell.
- **justworks-business** (`public/assets/shell.js`) is an early, hand-rolled host. Zapa: not a good fit; learn from
  it, don't reuse it.

## Verdict

**Go, starting smaller.**

**Riskiest assumption:** that `@kehto/shell` can be embedded in this plain React/Vite app and run a soyli-built
napplet offline, from a copy kept on the device.

**Second risk:** the open catalog. Labels can't tell a parent who a game is for (147 of 240 listings seen on one
relay had none), so the parent's look before download is the only gate.

**Changes to the spec this brings:**
- None to the rules: docs/00 already allows this (MIS-01, -02, -04, -08, -09).
- A new hard flag: third-party code in a kids' app.

## Ratings (2026-12-29)

- Parents try a game and say who it's for: little ones, bigger kids or teens.
- Kids propose a rating with three faces. It stays on the device.
- A parent logged in with Nostr can publish, only on their tap: the game, its version, the age group and the
  face. Nothing about the kid. Check whether NIP-32 labels fit before inventing a format.
- Login is optional, for parents only, in the Parent Zone, and never remembered: Amber approves each publish (NAP-20).
- No protection against fake ratings.

### Parked (2026-12-29): the rating system needs a vibe-therapist session first

Zapa: "the goal is to build a rating system age and fun, fun is measured by total game play vs other apps or parent
rating". Nothing gets built before that session. To settle there:

- Fun from play time: a game's share of the child's total time, a parent's rating, or both. The time is on the
  device only; sharing it with others would send a child's play data out (HF-01).
- Age: how a parent says it (little ones, bigger kids, teens).
- Whether existing likes order the catalog meanwhile. Found on 5 relays for the 267 listings on 2026-12-29: 112
  likes (kind 7) from 16 people on 71 games, 16 comments, 18 zaps. 375 labels (kind 1985) come from one account.
  So likes can order a part of the list, are few, and say nothing about age or children.

## Playing together (2026-12-29, a later feat)

- Over Bluetooth, or over the internet if a parent allows it. Friends match four animals; no names.
- The app makes the connection, not the game, so every game can use it.
- Reuse Cell Squad's code. Its Bluetooth link has never run between two real phones: test that first.
- Little Dragon has no Android app yet, and Bluetooth needs one.

## Smallest first version

Number Pods as a soyli napplet, bundled with the app and run through `@kehto/shell`, with its stats readable by
the Parent Zone. No catalog yet. Then search and download, then the update check.

## Discuss later

- Hiding or reporting a bad game, and showing the author's key.
- Taking the progress-key convention upstream as a NAP proposal.
- Whether napplets get the app's voice and read-along.
- Which relay mirrors to use.
- How much storage a game may use.
- Number Pods: the "Crypt Raider" and "Jetsons" names in its description and comments are other people's brands.

## Actionable prompt

```
Goal:      Make games downloadable and searchable in the parent view: any listed napplet,
           found and added from the Parent Zone, played offline by the child.
Reuse:     soyli 0.34.0 workflow (~/Work/napplets/duck-duel); @kehto/shell + @kehto/runtime
           (host); @soytec/protocol (manifest verify). Not justworks-business.
Do:        1. Spike: load duck-duel's dist/index.html through @kehto/shell on a scratch page,
              offline. 2. /vibe-feat: spec docs (new hard flag, shell,
              catalog, download, updates, progress key). 3. Number Pods: use the
              napplet in ~/Work/napplets/number-pods.
           4. Shell in Little Dragon with Number Pods bundled. 5. Catalog search + download.
           6. Update check with parent OK.
Don't:     Nothing a child taps publishes, installs or leaves the app; no auto-update without the parent's OK; built-in
           games stay built in; no new runtime deps until Zapa OKs kehto/soytec.
Done when: On a phone, a parent finds Number Pods in the Parent Zone search, downloads it,
           and the child plays it with the network off.
```
