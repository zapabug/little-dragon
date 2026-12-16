import { useSyncExternalStore } from 'react'

const KEY = 'little-dragon-v1'

// wind-down (MIS-06, BEH-10): play pauses after WIND_DOWN_MIN of open session;
// a parent hold grants EXTEND_MIN more, counted from the moment of the hold
export const WIND_DOWN_MIN = 15
export const EXTEND_MIN = 5
const MIN = 60 * 1000

const DEFAULTS = {
  profile: null,      // { locale, ageBand, nickname, createdAt }
  attempts: [],       // { ts, skill, ok, ms, level, taps }  — capped, local only
  levels: {},         // skill -> adaptive difficulty 1..4
  stars: 0,           // kid-facing reward count
  sessions: [],       // finished { start, end, rounds }
  openSession: null,  // { start, rounds, capAt }
  shareAnonymous: false, // benchmark consent — OFF by default, relay ships later
  soundOn: true,
  companion: { enabled: false, provider: 'auto' }, // local-LLM dragon persona — OFF by default; provider is
  // not read yet, kept for the planned local-LLM challenges feat (feat-skill-check.md)
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULTS }
    return { ...DEFAULTS, ...JSON.parse(raw) }
  } catch {
    return { ...DEFAULTS }
  }
}

let state = load()
const listeners = new Set()

function commit() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    /* storage unavailable — run in-memory */
  }
  listeners.forEach((l) => l())
}

export function getState() {
  return state
}

export function setPatch(patch) {
  state = { ...state, ...patch }
  commit()
}

export function subscribe(l) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useApp() {
  return useSyncExternalStore(subscribe, getState)
}

export function updateProfile(patch) {
  setPatch({ profile: { ...state.profile, ...patch } })
}

export function ensureSession() {
  // discard sessions left open more than 3h ago (device was off / app unused)
  if (state.openSession && Date.now() - state.openSession.start > 3 * 60 * 60 * 1000) {
    setPatch({ openSession: null })
  }
  if (!state.openSession) setPatch({ openSession: newSession(0) })
}

function newSession(rounds) {
  const start = Date.now()
  return { start, rounds, capAt: start + WIND_DOWN_MIN * MIN }
}

export function bumpSessionRound() {
  if (!state.openSession) {
    setPatch({ openSession: newSession(1) })
    return
  }
  setPatch({ openSession: { ...state.openSession, rounds: state.openSession.rounds + 1 } })
}

export function closeSession() {
  if (!state.openSession) return
  const { start, rounds } = state.openSession
  const finished = { start, rounds, end: Date.now() }
  setPatch({ sessions: [...state.sessions.slice(-29), finished], openSession: null })
}

// keeps the open session (its start and rounds stay in the history) and moves
// the cap to EXTEND_MIN from now
export function extendSession() {
  if (!state.openSession) {
    ensureSession()
    return
  }
  setPatch({ openSession: { ...state.openSession, capAt: Date.now() + EXTEND_MIN * MIN } })
}

// when the open session reaches its cap; sessions saved before capAt existed
// get the default cap
export function sessionCapAt() {
  const s = state.openSession
  if (!s) return null
  return s.capAt ?? s.start + WIND_DOWN_MIN * MIN
}

export function windDownDue() {
  const cap = sessionCapAt()
  return cap != null && Date.now() >= cap
}

export function recordRound({ skill, ok, ms, level, taps }) {
  const attempt = {
    ts: Date.now(),
    skill,
    ok: !!ok,
    ms: Math.round(ms || 0),
    level: level ?? null,
    taps: taps ?? null,
  }
  const attempts = [...state.attempts.slice(-499), attempt]
  setPatch({ attempts, stars: state.stars + 1 })
}

export function addStarOnly() {
  setPatch({ stars: state.stars + 1 })
}

const STARTING_LEVEL = { 3: 1, 4: 2, 5: 3 }

export function levelFor(skill) {
  const saved = state.levels[skill]
  if (saved) return saved
  const age = state.profile ? state.profile.ageBand : '4'
  return STARTING_LEVEL[age] ?? 2
}

export function setLevel(skill, lv) {
  const clamped = Math.max(1, Math.min(4, lv))
  setPatch({ levels: { ...state.levels, [skill]: clamped } })
}

// BEH-04: a skill's level changes only when a set of SET_ROUNDS ends:
// SET_UP or more clean rounds -> up 1, SET_DOWN or fewer -> down 1.
// Returns the change: 1, 0 or -1.
export const SET_ROUNDS = 5
const SET_UP = 4
const SET_DOWN = 1

export function finishSet(skill, clean) {
  const lv = levelFor(skill)
  const next = clean >= SET_UP ? lv + 1 : clean <= SET_DOWN ? lv - 1 : lv
  const clamped = Math.max(1, Math.min(4, next))
  if (clamped !== lv || state.levels[skill] == null) setLevel(skill, clamped)
  return clamped - lv
}

export function resetAll() {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
  state = { ...DEFAULTS }
  commit()
}
