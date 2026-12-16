// DragonBrain — optional on-device LLM that gives the dragon a living persona
// and picks small variations for rounds. Three providers, in priority order:
//
//   scripted  (always available, zero latency — the default and the fallback)
//   chrome    (Chrome built-in AI / Gemini Nano, `LanguageModel` — desktop Chrome 148+)
//   webllm    (small instruct model via WebLLM + WebGPU, loaded lazily from CDN)
//
// Guardrails are structural, not prompt-only: the model may only produce
// (a) short persona lines and (b) round parameters validated against the
// app's own allowlists. Any timeout, malformed JSON or out-of-range value
// falls back to scripted pools. Challenges are always built by the app.

import { getState } from './store.js'
import { dict } from './i18n.js'
import { pick, wordsFor } from './content.js'

const MODEL_CANDIDATES = [
  'Qwen2.5-0.5B-Instruct-q4f16_1-MLC',
  'Qwen2-0.5B-Instruct-q4f16_1-MLC',
  'SmolLM2-360M-Instruct-q4f16_1-MLC',
  'Llama-3.2-1B-Instruct-q4f16_1-MLC',
]

// mirror of CountFeed.LEVEL_RANGE — keep in sync
const COUNT_RANGE = { 1: [1, 3], 2: [1, 5], 3: [2, 7], 4: [4, 10] }

// runtime (never persisted): active provider + sessions. status is what the
// Parent Zone shows: off | loading | ready | error
const brain = { provider: null, locale: 'pt-PT', session: null, engine: null, modelId: null, status: 'off' }
const brainListeners = new Set()
let pending = null // the enable call in flight, shared by concurrent callers

function setStatus(status) {
  brain.status = status
  brainListeners.forEach((l) => l())
}

export function companionStatus() {
  return brain.status
}

export function onCompanionChange(l) {
  brainListeners.add(l)
  return () => {
    brainListeners.delete(l)
  }
}

export function companionWanted() {
  const c = getState().companion
  return !!(c && c.enabled)
}

// Unused today, kept on purpose: seeds of the planned local-LLM challenges
// feat (feat-skill-check.md, "Related, later"), with brain.modelId and the
// `preferred` provider choice of enableCompanion.
export function activeProvider() {
  return brain.provider
}

export async function detect() {
  const out = { chrome: 'no', webgpu: false }
  try {
    if (typeof LanguageModel !== 'undefined' && LanguageModel.availability) {
      out.chrome = await LanguageModel.availability()
    }
  } catch {
    /* keep 'no' */
  }
  try {
    out.webgpu =
      typeof navigator !== 'undefined' &&
      !!navigator.gpu &&
      !!(await navigator.gpu.requestAdapter())
  } catch {
    out.webgpu = false
  }
  return out
}

// ---------- enabling (call from a user gesture, e.g. the parent toggle) ----------

export async function enableCompanion(preferred = 'auto', onProgress) {
  if (brain.provider) return { ok: true, provider: brain.provider }
  if (!pending) {
    pending = startCompanion(preferred, onProgress).finally(() => {
      pending = null
    })
  }
  return pending
}

async function startCompanion(preferred, onProgress) {
  setStatus('loading')
  const det = await detect()
  let provider = preferred
  if (preferred === 'auto') {
    provider = det.chrome === 'available' ? 'chrome' : det.webgpu ? 'webllm' : null
  }
  if (!provider || provider === 'scripted') {
    setStatus('error')
    return { ok: false, reason: 'unavailable' }
  }
  brain.locale = getState().profile ? getState().profile.locale : 'pt-PT'
  try {
    if (provider === 'chrome') await enableChrome()
    else await enableWebLLM(onProgress)
    brain.provider = provider
    // the parent may have switched it off while the model was loading
    if (!companionWanted()) {
      disableCompanion()
      return { ok: false, reason: 'switched off' }
    }
    setStatus('ready')
    return { ok: true, provider }
  } catch (e) {
    brain.provider = null
    setStatus('error')
    return { ok: false, reason: String((e && e.message) || e).slice(0, 90) }
  }
}

// The parent's "on" is saved, the model is not: after a reload, load it again.
// A failure leaves the choice saved and shows as an error in the Parent Zone.
export function restoreCompanion() {
  if (companionWanted() && !brain.provider) enableCompanion('auto')
}

export function disableCompanion() {
  try {
    if (brain.session && brain.session.destroy) brain.session.destroy()
  } catch {
    /* ignore */
  }
  try {
    if (brain.engine && brain.engine.unload) await_unload(brain.engine)
  } catch {
    /* ignore */
  }
  brain.session = null
  brain.engine = null
  brain.provider = null
  setStatus('off')
}

// engine.unload is async — fire and forget, sessions die with the page anyway
function await_unload(engine) {
  Promise.resolve(engine.unload()).catch(() => {})
}

async function enableChrome() {
  if (typeof LanguageModel === 'undefined' || !LanguageModel.create) {
    throw new Error('Chrome built-in AI unavailable')
  }
  brain.session = await LanguageModel.create({
    initialPrompts: [{ role: 'system', content: systemPrompt(brain.locale) }],
  })
}

async function enableWebLLM(onProgress) {
  // lazy CDN import keeps the app bundle tiny; nothing loads unless a parent
  // explicitly turns the companion on
  const webllm = await import(/* @vite-ignore */ 'https://esm.run/@mlc-ai/web-llm')
  let lastErr = null
  for (const model of MODEL_CANDIDATES) {
    try {
      brain.engine = await webllm.CreateMLCEngine(model, {
        initProgressCallback: (r) => {
          if (onProgress && r && r.text) onProgress(String(r.text).slice(-60))
        },
      })
      brain.modelId = model
      return
    } catch (e) {
      lastErr = e
    }
  }
  throw lastErr || new Error('no suitable prebuilt model')
}

// ---------- prompting ----------

function systemPrompt(locale) {
  const lang = locale === 'pt-PT' ? 'European Portuguese (pt-PT)' : 'Canadian English'
  return [
    'You are Dragão, a warm, playful dragon living inside a preschool learning game for children aged 3-5.',
    'You are a play companion, never a teacher or examiner. Never mention tests, scores, IQ, winning or losing.',
    'Always answer ONLY with compact minified JSON of the shape {"cheer":"...","tweak":{...}} — no markdown, no extra text.',
    'For "cheer", write one very short spoken line (max 8 words) in ' + lang + ' that a 4-year-old would love.',
    'For "tweak", choose values ONLY from the allowed list in the user message; omit the key if none fit or none are allowed.',
  ].join(' ')
}

function allowedTweakSpec(game, locale, level) {
  if (game === 'word-builder') {
    return { word: wordsFor(locale, level).map((w) => w.w) }
  }
  if (game === 'count-feed') {
    const [lo, hi] = COUNT_RANGE[level] || COUNT_RANGE[2]
    return { n: [lo, hi] }
  }
  return null
}

function validateTweak(game, tweak, locale, level) {
  if (!tweak || typeof tweak !== 'object') return null
  if (game === 'word-builder') {
    const ok = wordsFor(locale, level).some((w) => w.w === tweak.word)
    return ok ? { word: tweak.word } : null
  }
  if (game === 'count-feed') {
    const [lo, hi] = COUNT_RANGE[level] || COUNT_RANGE[2]
    const n = Number(tweak.n)
    return Number.isInteger(n) && n >= lo && n <= hi ? { n } : null
  }
  return null
}

function withTimeout(promise, ms) {
  return Promise.race([
    Promise.resolve(promise),
    new Promise((resolve) => setTimeout(() => resolve(null), ms)),
  ])
}

// The companion speaks the app's current language: a language change applies
// from the next request.
async function useLocale(locale) {
  if (brain.locale === locale) return
  brain.locale = locale
  if (brain.provider === 'chrome') {
    try {
      if (brain.session && brain.session.destroy) brain.session.destroy()
    } catch {
      /* ignore */
    }
    brain.session = null
    await enableChrome()
  }
}

async function askLLM(userMsg, timeoutMs = 2500) {
  try {
    if (brain.provider === 'chrome' && brain.session) {
      const res = await withTimeout(brain.session.prompt(userMsg), timeoutMs)
      return res || null
    }
    if (brain.provider === 'webllm' && brain.engine) {
      const res = await withTimeout(
        brain.engine.chat.completions.create({
          messages: [
            { role: 'system', content: systemPrompt(brain.locale) },
            { role: 'user', content: userMsg },
          ],
          max_tokens: 60,
        }),
        timeoutMs,
      )
      return (res && res.choices && res.choices[0] && res.choices[0].message && res.choices[0].message.content) || null
    }
  } catch {
    return null
  }
  return null
}

// CMP-04: the reply must be the JSON object alone (surrounding whitespace is
// fine); prose, code fences or arrays around it count as no reply
function parseReply(text) {
  if (typeof text !== 'string') return null
  try {
    const j = JSON.parse(text.trim())
    return j && typeof j === 'object' && !Array.isArray(j) ? j : null
  } catch {
    return null
  }
}

function sanitizeLine(s, max = 70) {
  if (typeof s !== 'string') return null
  const t = s
    .replace(/[\r\n]+/g, ' ')
    .replace(/["`\\_*#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (!t || t.length > max) return null
  if (/https?:|www\.|\{|\}/i.test(t)) return null
  return t
}

// ---------- public per-round API ----------

// Synchronous, instant: scripted greet for the round. The game, and so its
// own audio prompt, starts only after the greet has been spoken (BEH-14).
export function quickPlan({ locale, roundNo }) {
  const t = dict(locale)
  const pool = (t.dragonLines && t.dragonLines.greet) || []
  return {
    greet: roundNo === 0 && pool.length ? pick(pool) : null,
    source: 'scripted',
  }
}

// Async enrichment (LLM only): a cheer line + a validated round tweak.
// Called at round start so it prefetches while the child plays; resolved at
// success time. Returns null on any failure — callers keep the scripted path.
export async function enrich({ game, locale, level }) {
  if (!companionWanted() || !brain.provider) return null
  const spec = allowedTweakSpec(game, locale, level)
  const user =
    `Game: ${game}. Level: ${level}. ` +
    `Allowed tweak values: ${spec ? JSON.stringify(spec) : 'none for this game'}. ` +
    'Return the JSON now.'
  try {
    await useLocale(locale)
  } catch {
    return null
  }
  const raw = await askLLM(user, 2500)
  const j = parseReply(raw)
  if (!j) return null
  return {
    cheer: sanitizeLine(j.cheer, 50),
    tweak: validateTweak(game, j.tweak, locale, level),
    source: 'llm',
  }
}
