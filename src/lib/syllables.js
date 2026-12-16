// BEH-15: split a spoken line into the pieces the highlight follows: syllables
// for pt-PT (written syllable rules), whole words for en-CA (English syllable
// splits are too irregular to show to a child learning to read).

const VOWELS = 'aeiouáéíóúâêôãõàü'
const isV = (ch) => VOWELS.includes(ch)
// consonant pairs that start a syllable together (pr, bl, ch, nh, ...)
const ONSETS = new Set(['pr', 'br', 'tr', 'dr', 'cr', 'gr', 'fr', 'vr', 'pl', 'bl', 'cl', 'gl', 'fl', 'ch', 'lh', 'nh'])
// an unaccented i or u after another vowel can share its syllable (pai, meu)
const GLIDES = 'iu'
const NASAL_PAIRS = new Set(['ão', 'ãe', 'õe', 'ãi'])
const WHOLE = new Set(['ao', 'aos'])

// Does the vowel at i take the next letter (an unaccented i or u) into its
// syllable? pai, meu, muito, viu, sai-a: yes. ra-i-nha, a-in-da, sa-ir, ra-iz,
// lu-a, ri-o: no (the i/u is followed by nh, by m/n + consonant, or by r/l/z
// that closes the syllable, or the first vowel is the weak one before a
// strong vowel).
function joinsGlide(w, i) {
  const c = w[i]
  const n = w[i + 1] || ''
  if (!GLIDES.includes(n) || n === c) return false
  const rest = w.slice(i + 2)
  if (rest.startsWith('nh')) return false
  if (/^[mn](?![aeiouáéíóúâêôãõ])/.test(rest) && rest.length > 0 && !/^[mn]$/.test(rest)) return false
  if (/^[rlz](?![aeiouáéíóúâêôãõ])/.test(rest)) return false
  return true
}

// Nuclei: [start, end) index ranges of the vowel groups in a lower-case word.
function nuclei(w) {
  const out = []
  let i = 0
  while (i < w.length) {
    if (!isV(w[i])) {
      i++
      continue
    }
    // qu / gu before a vowel: the u belongs to the consonant
    if (w[i] === 'u' && i > 0 && (w[i - 1] === 'q' || w[i - 1] === 'g') && isV(w[i + 1] || '')) {
      i++
      continue
    }
    let end = i + 1
    const pair = w.slice(i, i + 2)
    if (NASAL_PAIRS.has(pair) || joinsGlide(w, i)) end = i + 2
    out.push([i, end])
    i = end
  }
  return out
}

// Syllables of one word (letters only), as strings that join back to it.
export function syllablesPt(word) {
  const w = word.toLowerCase()
  if (WHOLE.has(w)) return [word]
  const nu = nuclei(w)
  if (nu.length < 2) return [word]
  const cuts = []
  for (let k = 0; k < nu.length - 1; k++) {
    const from = nu[k][1]
    const to = nu[k + 1][0] // consonants between two nuclei: w.slice(from, to)
    const n = to - from
    let cut
    if (n <= 1) cut = from // hiatus lu-a, vo-ar; one consonant ga-to
    else {
      const lastTwo = w.slice(to - 2, to)
      // the last two start the next syllable when they are a cluster (li-vro, ca-chor-ro)
      // or q/g + u (ad-qui-rir); otherwise only the last one does (gos-to, car-ro)
      const keep = ONSETS.has(lastTwo) || /^[qg]u$/.test(lastTwo) ? 2 : 1
      cut = to - keep
    }
    cuts.push(cut)
  }
  const out = []
  let prev = 0
  for (const c of cuts) {
    if (c > prev) out.push(word.slice(prev, c))
    prev = Math.max(prev, c)
  }
  out.push(word.slice(prev))
  return out
}

// rough syllable count, used only to time an English word
function beatsEn(word) {
  const groups = word.toLowerCase().replace(/e$/, '').match(/[aeiouy]+/g)
  return Math.max(1, groups ? groups.length : 1)
}

// Segments that rebuild the text exactly: { s, piece } where piece is the
// index of a lit-able piece, or null for spaces and punctuation. pieces[i]
// holds where it starts in the text, how long it takes (beats) and the pause
// after it (in beats: 1.5 after . ! ?, 0.8 after , ; :).
export function splitSpoken(text, locale) {
  const segs = []
  const pieces = []
  const re = /(\p{L}+(?:['’]\p{L}+)*)|([^\p{L}]+)/gu
  let m
  while ((m = re.exec(text))) {
    if (m[1]) {
      const parts = locale === 'pt-PT' ? syllablesPt(m[1]) : [m[1]]
      let at = m.index
      for (const p of parts) {
        segs.push({ s: p, piece: pieces.length })
        pieces.push({ start: at, beats: locale === 'pt-PT' ? 1 : beatsEn(p), pause: 0 })
        at += p.length
      }
    } else {
      segs.push({ s: m[2], piece: null })
      const last = pieces[pieces.length - 1]
      if (last) last.pause += /[.!?…]/.test(m[2]) ? 1.5 : /[,;:]/.test(m[2]) ? 0.8 : 0
    }
  }
  return { segs, pieces }
}
