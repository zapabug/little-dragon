import { getState } from './store.js'

// Anonymous benchmarking — DRAFT schema, deliberately not publishing anything
// yet. When a write-gated community relay ships, each finished session is
// published as ONE event signed with a fresh throwaway keypair (never reused,
// never tied to the child). Aggregation happens client-side with robust
// statistics (median / trimmed mean) so outliers and poisoning can't skew it.
//
// Event shape (Nostr NIP-01 style, custom regular kind in the 1000-9999 range):
//   kind: 3123
//   tags: [ ["locale", "pt-PT"|"en-CA"], ["age_band", "3"|"4"|"5"],
//           ["app_ver", "0.0.2"], ["mode", "practice"] ]
//   content: JSON { v: 1, rounds: [{skill, ok, ms, level}] }
// No names, no free text, no stable identifier of any kind.

// mirror: version in package.json (unpublished, Zapa 2026-12-16)
export const APP_VER = '0.0.2'
export const BENCHMARK_KIND = 3123
// The one place the benchmark relay URL goes. None is configured: publishing
// waits for HARD FLAG HF-01, so this stays null until it is decided.
export const BENCHMARK_RELAY = null

export function buildSessionEvent(rounds) {
  const { profile, shareAnonymous } = getState()
  return {
    kind: BENCHMARK_KIND,
    tags: [
      ['locale', profile ? profile.locale : 'pt-PT'],
      ['age_band', profile ? profile.ageBand : '4'],
      ['app_ver', APP_VER],
      ['mode', 'practice'],
    ],
    content: JSON.stringify({
      v: 1,
      rounds: rounds.map((a) => ({ skill: a.skill, ok: a.ok, ms: a.ms, level: a.level })),
    }),
    // pubkey: fresh ephemeral keypair per event — implemented with the relay.
  }
}

// Consent gate (BEN-01): nothing is ever published unless the parent
// explicitly turned sharing on AND a relay is configured.
export function canPublish() {
  return getState().shareAnonymous === true && typeof BENCHMARK_RELAY === 'string' && BENCHMARK_RELAY.length > 0
}
