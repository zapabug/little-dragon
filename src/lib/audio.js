import { useSyncExternalStore } from 'react'
import { getState } from './store.js'
import { splitSpoken } from './syllables.js'
import VOICE from '../assets/voice.json'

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

// quiet while the app is in the background
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return
    if (document.hidden) ctx.suspend().catch(() => {})
    else ctx.resume().catch(() => {})
  })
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

// --- clips (voice lines and place sounds): MP3 files shipped with the app ---
const buffers = new Map() // url -> Promise<AudioBuffer>, the most recent ones
const KEEP_BUFFERS = 60

function loadClip(url) {
  const known = buffers.get(url)
  if (known) {
    buffers.delete(url) // move to the end: most recent
    buffers.set(url, known)
    return known
  }
  const load = fetch(url)
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`no clip ${url}`))))
    .then((data) => audioCtx().decodeAudioData(data))
  load.catch(() => buffers.delete(url))
  buffers.set(url, load)
  if (buffers.size > KEEP_BUFFERS) buffers.delete(buffers.keys().next().value)
  return load
}

// Sounds are stopped while a screen closes: an error there would take the
// whole page down, so it never gets out
function halt(src, when = 0) {
  try {
    src.stop(when)
  } catch {
    /* it was not playing */
  }
}

// GAM-07: the sound of a place, looped until the returned function is called
export function playPlace(name) {
  if (!getState().soundOn || !audioCtx()) return () => {}
  let stopped = false
  let stop = () => {}
  loadClip(`${import.meta.env.BASE_URL}sounds/${name}.mp3`)
    .then((buffer) => {
      if (stopped) return
      const src = ctx.createBufferSource()
      const g = ctx.createGain()
      src.buffer = buffer
      src.loop = true
      src.connect(g).connect(ctx.destination)
      src.start()
      stop = () => {
        g.gain.setTargetAtTime(0, ctx.currentTime, 0.15)
        halt(src, ctx.currentTime + 0.8)
      }
    })
    .catch(() => {})
  return () => {
    stopped = true
    stop()
    stop = () => {}
  }
}

// --- the voice (BEH-12) ---
// voice.json (tools/voice): locale -> line -> [file, seconds]. A line without a
// clip, or whose clip fails to load, is spoken by the device's own engine.
function clipOf(key, locale) {
  const c = (VOICE[locale] || {})[key]
  return c ? { url: `${import.meta.env.BASE_URL}voice/${locale}/${c[0]}.mp3`, secs: c[1] } : null
}

// The fallback, the browser's speech engine: exact locale first, then the closest one. Voice lists differ by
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

function stepFrom(text, pieces, i, ms = beatMs) {
  stopStepping()
  setSpoken(text, i)
  const p = pieces[i]
  if (!p || i >= pieces.length - 1) return
  stepTimer = setTimeout(() => stepFrom(text, pieces, i + 1, ms), (p.beats + p.pause) * ms)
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
  return typeof window !== 'undefined' && getState().soundOn && !!text
}

// What is being said, so the next line can stop it: { stop() }
let playing = null

function stopVoice() {
  const p = playing
  playing = null
  if (p) p.stop()
}

// Say one part: its clip, or the device's voice. onStart(secs) runs when it is
// first heard (secs: the clip's length, null for the device's voice), onWord
// when the device's voice reports a word, onEnd(complete) once.
function say(text, clip, locale, { onStart, onWord, onEnd }) {
  let over = false
  const me = { stop: () => {} }
  const end = (complete) => {
    if (over) return
    over = true
    if (playing === me) playing = null
    onEnd(complete)
  }
  playing = me
  const device = () => {
    if (over) return
    if (!('speechSynthesis' in window)) {
      setTimeout(() => end(false), 0)
      return
    }
    try {
      const u = utterance(text, locale)
      u.onstart = () => !over && onStart(null)
      u.onboundary = (e) => !over && e.name === 'word' && onWord && onWord(e.charIndex)
      u.onend = () => end(true)
      u.onerror = () => end(false)
      me.stop = () => {
        // only while the device is speaking: a needless cancel() can silence
        // later clips on Android
        window.speechSynthesis.cancel()
        end(false)
      }
      liveUtterance = u
      window.speechSynthesis.speak(u)
    } catch {
      setTimeout(() => end(false), 0)
    }
  }
  const c = audioCtx() && clipOf(clip || text, locale)
  if (!c) return device()
  me.stop = () => end(false)
  loadClip(c.url).then((buffer) => {
    if (over) return
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.connect(ctx.destination)
    src.onended = () => end(true)
    me.stop = () => {
      src.onended = null
      halt(src)
      end(false)
    }
    src.start()
    onStart(c.secs)
  }, device)
}

// onEnd runs once the line has been spoken, interrupted or failed, and right
// away (next tick) when nothing is spoken at all (sound off). `clip`: the
// clip's name when it is not the line itself (a letter's sound).
export function speak(text, locale = 'pt-PT', { onEnd, clip } = {}) {
  if (!canSpeak(text)) {
    if (onEnd) setTimeout(onEnd, 0)
    return
  }
  const my = ++gen
  // the line before stops, and stops lighting up, at once
  stopVoice()
  stopStepping()
  setSpoken(null)
  const { pieces } = splitSpoken(text, locale)
  let startedAt = 0
  let device = false
  say(text, clip, locale, {
    onStart: (secs) => {
      if (my !== gen) return
      startedAt = performance.now()
      device = secs == null
      if (!pieces.length) setSpoken(text)
      else if (device) stepFrom(text, pieces, 0)
      else {
        // the pieces share the clip's length; the last pause is not in it
        const beats = totalBeats(pieces) - pieces[pieces.length - 1].pause
        stepFrom(text, pieces, 0, (secs * 1000) / beats)
      }
    },
    onWord: (charIndex) => {
      if (my !== gen) return
      // the last piece that starts at or before the word the engine is on
      let i = 0
      while (i + 1 < pieces.length && pieces[i + 1].start <= charIndex) i++
      stepFrom(text, pieces, i)
    },
    onEnd: (complete) => {
      if (my === gen) {
        stopStepping()
        liveUtterance = null
        setSpoken(null)
        // re-measure the device's pace from a line read to its end
        const beats = totalBeats(pieces)
        if (complete && device && startedAt && beats >= 3) {
          const measured = (performance.now() - startedAt) / beats
          beatMs = Math.min(BEAT_MAX, Math.max(BEAT_MIN, beatMs * 0.7 + measured * 0.3))
        }
      }
      if (onEnd) onEnd()
    },
  })
}

// Say the parts one by one (gapMs apart), each lit as (id, index) while it is
// said, e.g. "ba" "na" "na" then "banana" (GAM-02). A part is a line or
// { text, clip }. Anything else spoken stops it. onEnd runs once: after the
// last part, when it is stopped, or right away (next tick) when nothing is spoken.
export function speakSequence(parts, locale = 'pt-PT', { id = null, gapMs = 250, onEnd } = {}) {
  if (!parts.length || !canSpeak('x')) {
    if (onEnd) setTimeout(onEnd, 0)
    return
  }
  const my = ++gen
  stopVoice()
  stopStepping()
  setSpoken(null)
  const end = () => {
    if (my === gen) {
      liveUtterance = null
      setSpoken(null)
    }
    if (onEnd) onEnd()
  }
  const next = (i) => {
    const { text, clip } = typeof parts[i] === 'string' ? { text: parts[i] } : parts[i]
    say(text, clip, locale, {
      onStart: () => {
        if (my === gen) setSpoken(id, i)
      },
      onEnd: () => {
        if (my !== gen || i + 1 >= parts.length) return end()
        // between two parts a new line has nothing to stop, so check again
        setTimeout(() => (my === gen ? next(i + 1) : end()), gapMs)
      },
    })
  }
  next(0)
}

// stop talking (a game was left)
export function hush() {
  gen++
  stopVoice()
  stopStepping()
  setSpoken(null)
}
