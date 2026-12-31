// Every line the app can say, read from the app's own dictionaries and pools,
// as JSON: [{ locale, key, text } | { locale, key, piece } | { locale, key, sound }].
// key is what speak() looks up (BEH-12).
import { DICTS } from '../../src/lib/i18n.js'
import { COUNTABLES, EN_WORDS, PT_WORDS, pieceClip } from '../../src/lib/content.js'

const out = []
for (const [locale, t] of Object.entries(DICTS)) {
  const seen = new Set()
  const add = (key, what) => {
    if (!key || seen.has(key)) return
    seen.add(key)
    out.push({ locale, key, ...what })
  }
  const line = (text) => add(text, { text })
  const words = locale === 'pt-PT' ? PT_WORDS : EN_WORDS

  Object.values(t.pillarAudio).forEach(line)
  ;[t.morePrompt, t.lessPrompt, t.patternPrompt, t.patternGapPrompt, t.mirrorPrompt, t.oddPrompt, t.firstPrompt, t.firstLetterPrompt].forEach(line)
  ;[t.tapAgain, t.hintFind, t.hintListen, t.hintGap, ...Object.values(t.a11y.colors).map((x) => x.toLowerCase()), ...Object.values(t.a11y.shapes)].forEach(line)
  ;[t.countDone, t.countAgain, t.dressGood, t.napTime, t.learnFirstSay].forEach(line)
  t.dragonLines.greet.forEach(line)
  // the end of a set, as ActivityShell puts it together
  for (const up of ['', ` ${t.levelUp}`]) for (const news of ['', ` ${t.gamesOpen}`]) line(t.setDone + up + news)
  for (const item of COUNTABLES.map((k) => t.itemWords[k])) {
    for (let n = 1; n <= 10; n++) line(`${t.countSentence(n, item)}.`)
    for (let n = 1; n <= 13; n++) line(t.countWord(n, item))
  }
  for (let a = 1; a <= 10; a++) {
    for (let b = 1; b < 10; b++) {
      if (a + b <= 10) line(t.addAsk(a, b))
      if (b < a) line(t.takeAsk(a, b))
    }
  }
  Object.values(t.pictureNames).forEach(line)
  Object.values(t.letterWords).forEach(line)
  words.forEach((w) => line(w.w))
  t.letters.forEach((l) => add(`sound:${l}`, { sound: l }))
  words.forEach((w) => w.seq.forEach((_, i) => {
    const key = pieceClip(locale, w, i)
    add(key, { piece: key.slice('piece:'.length) })
  }))
}
console.log(JSON.stringify(out))
