import { useSyncExternalStore } from 'react'
import { getState } from './store.js'
import { splitSpoken } from './syllables.js'

// --- tiny synth for UI sounds (no audio assets needed) ---
let ctx = null

function audioCtx() {
  if (typeof window === 'undefined') return null
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  return ctx
}

function tone(freq, start, dur, type = 'sine', gain = 0.16) {
  const ac = audioCtx()
  if (!ac) return
  try {
    const osc = ac.createOscillator()
    const g = ac.createGain()
    osc.type = type
    osc.frequency.value = freq
    g.gain.setValueAtTime(0.0001, ac.currentTime + start)
    g.gain.exponentialRampToValueAtTime(gain, ac.currentTime + start + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + start + dur)
    osc.connect(g).connect(ac.destination)
    osc.start(ac.currentTime + start)
    osc.stop(ac.currentTime + start + dur + 0.05)
  } catch {
    /* ignore */
  }
}

export const sfx = {
  tap() {
    if (getState().soundOn) tone(660, 0, 0.08, 'sine', 0.1)
  },
  good() {
    if (!getState().soundOn) return
    tone(523, 0, 0.12)
    tone(659, 0.1, 0.12)
    tone(784, 0.2, 0.22)
  },
  tryAgain() {
    if (!getState().soundOn) return
    tone(233, 0, 0.15, 'triangle', 0.12)
    tone(196, 0.12, 0.2, 'triangle', 0.12)
  },
}

// --- voice prompts via the browser's built-in speech engine ---
// pt-PT and en-CA voices when the device has them; graceful no-op otherwise.
// BEH-12: exact locale first, then the closest one. Voice lists differ by
// device: espeak-ng (Linux) tags European Portuguese as plain "pt" and lists
// "pt-BR" first, so a Brazilian voice is never a fallback for pt-PT.
const CLOSEST = { 'pt-PT': ['pt'], 'en-CA': ['en-US'] }

// the list loads in the background; asking once at start has it ready by the
// time the child taps something
if (typeof window !== 'undefined' && 'speechSynthesis' in window) window.speechSynthesis.getVoices()

function pickVoice(lang) {
  try {
    const tag = (v) => v.lang.replace('_', '-').toLowerCase()
    const all = window.speechSynthesis.getVoices()
    const want = lang.toLowerCase()
    const base = want.slice(0, 2)
    const allowed = (v) => !(want === 'pt-pt' && tag(v) === 'pt-br')
    const choose = (voices) => {
      const byTag = (wanted) => voices.find((v) => tag(v) === wanted.toLowerCase())
      return (
        byTag(want) ||
        (CLOSEST[lang] || []).map(byTag).find(Boolean) ||
        voices.find((v) => tag(v).startsWith(base) && allowed(v)) ||
        null
      )
    }
    // espeak-ng also lists every voice as "+variant" copies; plain ones first
    const plainFirst = (vs) => [...vs.filter((v) => !v.name.includes('+')), ...vs.filter((v) => v.name.includes('+'))]
    // MIS-04: a voice that runs on the device first; a remote one (it sends the
    // text to a server) only when the device has no local voice for the language
    return choose(plainFirst(all.filter((v) => v.localService))) || choose(plainFirst(all.filter((v) => !v.localService)))
  } catch {
    return null
  }
}

// The utterance being spoken. Chrome can drop an utterance's events when
// nothing references it, so it is kept here until it ends.
let liveUtterance = null

// BEH-15: what the voice is reading right now: the line (or a sequence's id)
// and which piece of it (a syllable in pt-PT, a word in en-CA; for a
// sequence, which part). null / -1 when nothing is being read.
let spokenNow = null
let spokenAt = -1
const spokenListeners = new Set()

function setSpoken(text, at = -1) {
  if (spokenNow === text && spokenAt === at) return
  spokenNow = text
  spokenAt = at
  spokenListeners.forEach((l) => l())
}

function subscribeSpoken(l) {
  spokenListeners.add(l)
  return () => {
    spokenListeners.delete(l)
  }
}

export function useSpokenText() {
  return useSyncExternalStore(subscribeSpoken, () => spokenNow)
}

export function useSpokenAt() {
  return useSyncExternalStore(subscribeSpoken, () => spokenAt)
}

// BEH-15: the highlight follows the voice piece by piece. Engines that send
// word events (Android, Windows, macOS) move it to the word being said;
// between events, and on engines that send none (espeak-ng on Linux), it
// steps on an estimate: beatMs per syllable plus the pause after punctuation.
// beatMs starts at what espeak-ng takes at rate 0.85 and is re-measured from
// every line read to its end.
let beatMs = 220
const BEAT_MIN = 120
const BEAT_MAX = 450
let stepTimer = null
// every speak/speakSequence call starts a new generation; older callbacks stop
let gen = 0

function stopStepping() {
  clearTimeout(stepTimer)
  stepTimer = null
}

function stepFrom(text, pieces, i) {
  stopStepping()
  setSpoken(text, i)
  const p = pieces[i]
  if (!p || i >= pieces.length - 1) return
  stepTimer = setTimeout(() => stepFrom(text, pieces, i + 1), (p.beats + p.pause) * beatMs)
}

function totalBeats(pieces) {
  return pieces.reduce((n, p) => n + p.beats + p.pause, 0)
}

function utterance(text, locale) {
  const u = new SpeechSynthesisUtterance(text)
  u.lang = locale
  const v = pickVoice(locale)
  if (v) u.voice = v
  u.rate = 0.85
  u.pitch = 1.05
  return u
}

function canSpeak(text) {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && getState().soundOn && !!text
}

// onEnd runs once the line has been spoken, interrupted or failed, and right
// away (next tick) when nothing is spoken at all (sound off, no engine).
export function speak(text, locale = 'pt-PT', { onEnd } = {}) {
  const later = () => {
    if (onEnd) setTimeout(onEnd, 0)
  }
  if (!canSpeak(text)) return later()
  try {
    const my = ++gen
    // the line before stops lighting up at once
    stopStepping()
    setSpoken(null)
    const u = utterance(text, locale)
    const { pieces } = splitSpoken(text, locale)
    let ended = false
    let startedAt = 0
    const finish = (complete) => {
      if (ended) return
      ended = true
      if (my === gen) {
        stopStepping()
        liveUtterance = null
        setSpoken(null)
        // re-measure the pace from a line read to its end (not cut short)
        const beats = totalBeats(pieces)
        if (complete && startedAt && beats >= 3) {
          const measured = (performance.now() - startedAt) / beats
          beatMs = Math.min(BEAT_MAX, Math.max(BEAT_MIN, beatMs * 0.7 + measured * 0.3))
        }
      }
      if (onEnd) onEnd()
    }
    u.onstart = () => {
      if (my !== gen) return
      startedAt = performance.now()
      if (pieces.length) stepFrom(text, pieces, 0)
      else setSpoken(text)
    }
    u.onboundary = (e) => {
      if (my !== gen || e.name !== 'word') return
      // the last piece that starts at or before the word the engine is on
      let i = 0
      while (i + 1 < pieces.length && pieces[i + 1].start <= e.charIndex) i++
      stepFrom(text, pieces, i)
    }
    u.onend = () => finish(true)
    u.onerror = () => finish(false)
    window.speechSynthesis.cancel()
    liveUtterance = u
    window.speechSynthesis.speak(u)
  } catch {
    later()
  }
}

// GAM-02 sound-out: say the parts one by one (gapMs apart), each lit as
// (id, index) while it is said, e.g. "ba" "na" "na" then "banana". Anything
// else spoken stops it. onEnd runs once: after the last part, when it is
// stopped, or right away (next tick) when nothing is spoken.
export function speakSequence(parts, locale = 'pt-PT', { id, gapMs = 250, onEnd } = {}) {
  if (!parts.length || !canSpeak(parts[0])) {
    if (onEnd) setTimeout(onEnd, 0)
    return
  }
  const my = ++gen
  stopStepping()
  let finished = false
  const end = () => {
    if (finished) return
    finished = true
    if (my === gen) {
      liveUtterance = null
      setSpoken(null)
    }
    if (onEnd) onEnd()
  }
  const say = (i) => {
    if (my !== gen) return end()
    let ended = false
    const u = utterance(parts[i], locale)
    u.onstart = () => {
      if (my === gen) setSpoken(id, i)
    }
    const next = () => {
      if (ended) return
      ended = true
      if (my === gen && i + 1 < parts.length) setTimeout(() => say(i + 1), gapMs)
      else end()
    }
    u.onend = next
    u.onerror = next
    liveUtterance = u
    window.speechSynthesis.speak(u)
  }
  try {
    window.speechSynthesis.cancel()
    say(0)
  } catch {
    end()
  }
}
