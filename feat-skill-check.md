# Feat: Skill check and anonymous baseline — PROPOSED

**Status: PROPOSED, not specced, not built.** A gist drafted from Zapa's words (2026-12-15) so the idea is not
lost. Before any building it needs a `/vibe-therapist` pass and its own spec (`/vibe-feat`). HARD FLAG HF-01
(children's play data leaving the device) applies to the whole sharing part.

## The idea

A parent turns on a **skill check**, "kinda like homework": a short, fixed set of rounds the child plays. The
parent follows the child's progress from check to check in the Parent Zone. With the parent's consent, each
check is also **reported to Nostr, as anonymously as possible**, so results from many children build a
**baseline** per age band and language. Parents can then see how their child is doing against that baseline.

## Why a separate check, not everyday play

Everyday play adapts to each child (BEH-04 staircase, companion tweaks), so its results cannot be compared
between children or over time. A check with the same fixed rounds for every child of an age band can. That
is what makes a baseline mean something.

## Pieces (gist)

| Piece | What | State |
| --- | --- | --- |
| Check mode | Parent starts it from the Parent Zone; fixed rounds per skill for the age band; no level changes, no companion tweaks | fuzzy |
| Progress over time | Each check's results kept on the device; the Parent Zone shows them check by check | fuzzy |
| Anonymous report | One Nostr event per check, signed with a fresh throwaway key, no identifiers (draft event in `docs/06`) | unknown, HF-01 |
| Baseline | Aggregate the events per age band, language and skill (median or trimmed mean), shown to parents | unknown |
| Consent | Today's "Anonymous sharing" switch becomes the consent for this | known |

Already there: the draft event (`src/lib/benchmark.js`, kind 3123), the sharing switch (off by default; its
text says nothing leaves the device), and `canPublish()` (consent and a relay).

## Conflicts to settle with the current spec

- **MIS-03 "nothing looks like a test".** Proposed: to the child the check looks like a normal dragon game;
  only the parent knows it is a check.
- **MIS-01 / MIS-05.** No scores for the child; parent language stays warm, never "below average". A
  comparison with the baseline needs wording that keeps to bands, not ranks.
- **"Completely anonymous" vs "track progress".** Following one child over time needs the checks linked.
  Proposed: that link exists only on the device (the parent's view); what leaves the device is unlinkable,
  one event per check. Following a child across devices would need a link on the relay and breaks anonymity.
- **Keys.** Throwaway keys generated in the app: part of HF-01.

## Related, later (own feat)

**Local-LLM challenges** (Zapa, 2026-12-15): a local model connects and tailors challenges or runs checks.
Seeds already in the code, unused today: the provider choice (`companion.provider`, `enableCompanion`'s
`preferred`), `activeProvider()`, `brain.modelId` (`src/lib/dragonBrain.js`). It would change CMP-08 ("the
model never builds challenges"), so it needs its own spec.

## Discuss later

- Which skills, how many rounds per check, how often (a homework schedule?).
- Whether the check is a screen the parent hands over, or a flag that makes the next games count.
- Who runs the relay, and how it is write-gated against junk.
- The relay sees the device's IP address and the event time: is rounding the time enough, or is more needed?
- How many reports before a baseline is shown at all.
- Privacy law for children's data in Portugal (GDPR): truly unlinkable data may fall outside it; check.
