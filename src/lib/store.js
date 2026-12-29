import { useSyncExternalStore } from 'react'
import { removeAllGameFiles, removeGameFile } from './gameFiles.js'

const KEY = 'little-dragon-v1'

// wind-down (BEH-10, PAR-12): play pauses after WIND_DOWN_MIN of open session;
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
  openSession: null,  // { start, rounds, capAt, lastAt } — lastAt: last moment of play
  shareAnonymous: false, // benchmark consent — OFF by default, relay ships later
  soundOn: true,
  companion: { enabled: false, provider: 'auto' }, // local-LLM dragon persona — OFF by default; provider is
  // not read yet, kept for the planned local-LLM challenges feat (feat-skill-check.md)
  playTime: { total: {}, days: {} }, // BEH-17: total { game -> ms }, days { YYYY-MM-DD -> { game -> ms } }
  added: {},          // NAP-10: games a parent added, id -> { d, title, description, author, hash, createdAt, picture }
  fullScreen: [],     // NAP-17: napplets that open without the bar
  gamesOff: [],       // PAR-11: games the parent switched off
  learnFirst: { on: false, games: ['dress-dragon', 'duck-duel', 'winniegolf'], unlock: 'set', minutes: 10, openFor: 'day' }, // BEH-18, PAR-10
  earnedAt: null,     // when a learning game last opened the waiting games
  learned: { day: null, ms: 0 }, // BEH-18: learning time of that day, toward the next opening
  windDownOn: true,   // PAR-12: the sleepy dragon
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULTS }
    return upgrade({ ...DEFAULTS, ...JSON.parse(raw) })
  } catch {
    return { ...DEFAULTS }
  }
}

// Saved before learn first had minutes: Duck Duck Duel and Winnie Golf were
// missing from its games (they came in 0.0.2), so they join here, once.
function upgrade(saved) {
  const { learnFirst } = saved
  if (learnFirst.minutes) return saved
  const games = [...new Set([...learnFirst.games, 'duck-duel', 'winniegolf'])]
  return { ...saved, learnFirst: { ...learnFirst, games, minutes: DEFAULTS.learnFirst.minutes } }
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
  // BEH-09: a session opened more than 3h ago is over (device was off / app unused)
  if (state.openSession && Date.now() - state.openSession.start > 3 * 60 * 60 * 1000) closeSession()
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
  const sessions = worthKeeping(state.openSession) ? [...state.sessions.slice(-29), sessionSpan(state.openSession)] : state.sessions
  setPatch({ sessions, openSession: null })
}

// BEH-09: a round was played, or at least a minute of any game
export function worthKeeping({ start, rounds, lastAt }) {
  return rounds > 0 || (lastAt != null && lastAt - start >= MIN)
}

// a session as the history keeps it: it ends at the last moment of play
export function sessionSpan({ start, rounds, lastAt }) {
  return { start, rounds, end: lastAt ?? start }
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
  if (!state.windDownOn) return false
  const cap = sessionCapAt()
  return cap != null && Date.now() >= cap
}

// PAR-12: switching the sleepy dragon on starts a fresh WIND_DOWN_MIN
export function setWindDown(on) {
  const s = state.openSession
  setPatch({ windDownOn: on, openSession: on && s ? { ...s, capAt: Date.now() + WIND_DOWN_MIN * MIN } : s })
}

// PAR-10: switching learn first on always starts with the games closed
export function setLearnFirst(patch) {
  const fresh = patch.on ? { earnedAt: null, learned: DEFAULTS.learned } : {}
  setPatch({ learnFirst: { ...state.learnFirst, ...patch }, ...fresh })
}

export function toggleGame(id) {
  const off = state.gamesOff
  setPatch({ gamesOff: off.includes(id) ? off.filter((g) => g !== id) : [...off, id] })
}

// --- napplets (docs/08) ---

export function setFullScreen(id, on) {
  const others = state.fullScreen.filter((g) => g !== id)
  setPatch({ fullScreen: on ? [...others, id] : others })
}

// a new version replaces the entry; a new game starts as one that waits (NAP-06)
export function addGame(id, game) {
  const { added, learnFirst } = state
  setPatch({
    added: { ...added, [id]: game },
    learnFirst: added[id] ? learnFirst : { ...learnFirst, games: [...learnFirst.games, id] },
  })
}

export function removeGame(id) {
  const { [id]: gone, ...added } = state.added
  const without = (ids) => ids.filter((g) => g !== id)
  setPatch({
    added,
    gamesOff: without(state.gamesOff),
    fullScreen: without(state.fullScreen),
    learnFirst: { ...state.learnFirst, games: without(state.learnFirst.games) },
  })
  forgetSaves(`napplet-state:${id}:`)
  return removeGameFile(id)
}

// napplets' own saves, kept by the host next to the app's state
function forgetSaves(prefix) {
  try {
    Object.keys(localStorage).filter((key) => key.startsWith(prefix)).forEach((key) => localStorage.removeItem(key))
  } catch {
    /* storage unavailable: nothing was saved */
  }
}

// --- time played per game (BEH-17) ---
const KEEP_DAYS = 7

// the local date, YYYY-MM-DD
export function dayKey(ts) {
  const d = new Date(ts)
  const two = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`
}

function firstKeptDay() {
  const d = new Date()
  d.setDate(d.getDate() - (KEEP_DAYS - 1))
  return dayKey(d)
}

// `at`: when the counted time ended
export function addPlayTime(id, ms, at) {
  const { total, days } = state.playTime
  const first = firstKeptDay()
  const kept = Object.fromEntries(Object.entries(days).filter(([day]) => day >= first))
  const today = dayKey(Date.now())
  const add = (times = {}) => ({ ...times, [id]: (times[id] || 0) + ms })
  const s = state.openSession
  setPatch({
    playTime: { total: add(total), days: { ...kept, [today]: add(kept[today]) } },
    openSession: s ? { ...s, lastAt: at } : s,
  })
}

// { game -> ms } for the last 7 days
export function weekPlayTime({ days }) {
  const first = firstKeptDay()
  const sum = {}
  for (const [day, times] of Object.entries(days)) {
    if (day < first) continue
    for (const [id, ms] of Object.entries(times)) sum[id] = (sum[id] || 0) + ms
  }
  return sum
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

// BEH-20: a set is a wave: an easy start, two rounds at the level, a breather,
// then a harder one to finish
const WAVE = [-1, 0, 0, -1, 1]

export function roundLevel(level, played) {
  return Math.max(1, Math.min(4, level + (WAVE[played] ?? 0)))
}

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
  forgetSaves('napplet')
  removeAllGameFiles().catch(() => {})
  state = { ...DEFAULTS }
  commit()
}
