import { useSyncExternalStore } from 'react'
import { getState } from './store.js'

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

// BEH-15: the text the engine is reading right now (from its start event to
// its end), so screens can light it up; null when nothing is being read
let spokenNow = null
const spokenListeners = new Set()

function setSpokenNow(text) {
  if (spokenNow === text) return
  spokenNow = text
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

// onEnd runs once the line has been spoken, interrupted or failed, and right
// away (next tick) when nothing is spoken at all (sound off, no engine).
export function speak(text, locale = 'pt-PT', { onEnd } = {}) {
  const later = () => {
    if (onEnd) setTimeout(onEnd, 0)
  }
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return later()
  if (!getState().soundOn || !text) return later()
  try {
    const u = new SpeechSynthesisUtterance(text)
    u.lang = locale
    const v = pickVoice(locale)
    if (v) u.voice = v
    u.rate = 0.85
    u.pitch = 1.05
    let ended = false
    const finish = () => {
      if (ended) return
      ended = true
      if (liveUtterance === u) {
        liveUtterance = null
        setSpokenNow(null)
      }
      if (onEnd) onEnd()
    }
    u.onstart = () => {
      if (liveUtterance === u) setSpokenNow(text)
    }
    u.onend = finish
    u.onerror = finish
    window.speechSynthesis.cancel()
    liveUtterance = u
    window.speechSynthesis.speak(u)
  } catch {
    later()
  }
}
