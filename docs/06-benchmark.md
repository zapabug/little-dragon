# 06 — Anonymous benchmark (DRAFT, not live)

Code: `src/lib/benchmark.js`. Nothing is published, no relay is configured, and there is no signing code.
Building this is blocked on HARD FLAG HF-01 in planning.md (keys, children's data leaving the device).

## Draft event (as received)

- One Nostr-style event per finished session. Kind `3123` (custom regular kind).
- Tags: `["locale", "pt-PT"|"en-CA"]`, `["age_band", "3"|"4"|"5"]`, `["app_ver", "0.0.2"]`, `["mode", "practice"]`.
- Content: `{ "v": 1, "rounds": [{ "skill", "ok", "ms", "level" }] }`. No names, no free text, no stable identifier.
- Planned: a fresh throwaway keypair per event, a write-gated relay, client-side aggregation with median or
  trimmed means.

## Consent

| ID | Rule |
| --- | --- |
| BEN-01 | Sharing is off by default. Nothing may be published unless a parent turned it on **and** a relay is configured. `canPublish()` checks both; the relay URL lives only in `BENCHMARK_RELAY` (`benchmark.js`), which is `null` until HF-01 is decided. |
