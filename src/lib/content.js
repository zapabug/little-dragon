// Content pools per locale. Pictures come from src/components/Icons.jsx;
// audio prompts are spoken with the device's speech engine (src/lib/audio.js).

// Word builder pools (GAM-02). `seq`: the pieces, syllables in pt-PT and
// sounds in en-CA (a letter, or letters that make one sound).
// `icon` is the picture's name (src/assets/pics, tools/pics).
export const PT_WORDS = [
  { w: 'bola', seq: ['bo', 'la'], icon: 'ball', level: 1 },
  { w: 'lua', seq: ['lu', 'a'], icon: 'moon', level: 1 },
  { w: 'gato', seq: ['ga', 'to'], icon: 'cat', level: 1 },
  { w: 'uva', seq: ['u', 'va'], icon: 'grapes', level: 1 },
  { w: 'vaca', seq: ['va', 'ca'], icon: 'cow', level: 1 },
  { w: 'cama', seq: ['ca', 'ma'], icon: 'bed', level: 1 },
  { w: 'casa', seq: ['ca', 'sa'], icon: 'house', level: 1 },
  { w: 'sapo', seq: ['sa', 'po'], icon: 'frog', level: 1 },
  { w: 'pipa', seq: ['pi', 'pa'], icon: 'barrel', level: 1 },
  { w: 'mesa', seq: ['me', 'sa'], icon: 'table', level: 1 },
  { w: 'dado', seq: ['da', 'do'], icon: 'die', level: 1 },
  { w: 'sopa', seq: ['so', 'pa'], icon: 'soup', level: 1 },
  { w: 'pato', seq: ['pa', 'to'], icon: 'duck', level: 1 },
  { w: 'foca', seq: ['fo', 'ca'], icon: 'seal', level: 1 },
  { w: 'bolo', seq: ['bo', 'lo'], icon: 'cake', level: 1 },
  { w: 'rato', seq: ['ra', 'to'], icon: 'mouse', level: 1 },
  { w: 'lobo', seq: ['lo', 'bo'], icon: 'wolf', level: 1 },
  { w: 'banana', seq: ['ba', 'na', 'na'], icon: 'banana', level: 2 },
  { w: 'tomate', seq: ['to', 'ma', 'te'], icon: 'tomato', level: 2 },
  { w: 'macaco', seq: ['ma', 'ca', 'co'], icon: 'monkey', level: 2 },
  { w: 'sapato', seq: ['sa', 'pa', 'to'], icon: 'shoe', level: 2 },
  { w: 'boneca', seq: ['bo', 'ne', 'ca'], icon: 'doll', level: 2 },
  { w: 'pipoca', seq: ['pi', 'po', 'ca'], icon: 'popcorn', level: 2 },
  { w: 'janela', seq: ['ja', 'ne', 'la'], icon: 'window', level: 2 },
  { w: 'camelo', seq: ['ca', 'me', 'lo'], icon: 'camel', level: 2 },
  { w: 'borboleta', seq: ['bor', 'bo', 'le', 'ta'], icon: 'butterfly', level: 3 },
  { w: 'tartaruga', seq: ['tar', 'ta', 'ru', 'ga'], icon: 'turtle', level: 3 },
  { w: 'bicicleta', seq: ['bi', 'ci', 'cle', 'ta'], icon: 'bicycle', level: 3 },
  { w: 'elefante', seq: ['e', 'le', 'fan', 'te'], icon: 'elephant', level: 3 },
  { w: 'telefone', seq: ['te', 'le', 'fo', 'ne'], icon: 'phone', level: 3 },
  { w: 'chocolate', seq: ['cho', 'co', 'la', 'te'], icon: 'chocolate', level: 3 },
  { w: 'dinossauro', seq: ['di', 'nos', 'sau', 'ro'], icon: 'dinosaur', level: 3 },
  { w: 'limonada', seq: ['li', 'mo', 'na', 'da'], icon: 'lemonade', level: 3 },
  { w: 'caranguejo', seq: ['ca', 'ran', 'gue', 'jo'], icon: 'crab', level: 3 },
]

export const EN_WORDS = [
  { w: 'cat', seq: ['c', 'a', 't'], icon: 'cat', level: 1 },
  { w: 'dog', seq: ['d', 'o', 'g'], icon: 'dog', level: 1 },
  { w: 'sun', seq: ['s', 'u', 'n'], icon: 'sun', level: 1 },
  { w: 'hat', seq: ['h', 'a', 't'], icon: 'hat', level: 1 },
  { w: 'fox', seq: ['f', 'o', 'x'], icon: 'fox', level: 1 },
  { w: 'pig', seq: ['p', 'i', 'g'], icon: 'pig', level: 1 },
  { w: 'cup', seq: ['c', 'u', 'p'], icon: 'cup', level: 1 },
  { w: 'hen', seq: ['h', 'e', 'n'], icon: 'hen', level: 1 },
  { w: 'bug', seq: ['b', 'u', 'g'], icon: 'bug', level: 1 },
  { w: 'van', seq: ['v', 'a', 'n'], icon: 'van', level: 1 },
  { w: 'bus', seq: ['b', 'u', 's'], icon: 'bus', level: 1 },
  { w: 'box', seq: ['b', 'o', 'x'], icon: 'box', level: 1 },
  { w: 'jet', seq: ['j', 'e', 't'], icon: 'jet', level: 1 },
  { w: 'bed', seq: ['b', 'e', 'd'], icon: 'bed', level: 1 },
  { w: 'fish', seq: ['f', 'i', 'sh'], icon: 'fish', level: 2 },
  { w: 'star', seq: ['s', 't', 'ar'], icon: 'star', level: 2 },
  { w: 'duck', seq: ['d', 'u', 'ck'], icon: 'duck', level: 2 },
  { w: 'ship', seq: ['sh', 'i', 'p'], icon: 'ship', level: 2 },
  { w: 'sheep', seq: ['sh', 'ee', 'p'], icon: 'sheep', level: 2 },
  { w: 'frog', seq: ['f', 'r', 'o', 'g'], icon: 'frog', level: 3 },
  { w: 'crab', seq: ['c', 'r', 'a', 'b'], icon: 'crab', level: 3 },
  { w: 'drum', seq: ['d', 'r', 'u', 'm'], icon: 'drum', level: 3 },
  { w: 'train', seq: ['t', 'r', 'ai', 'n'], icon: 'train', level: 3 },
  { w: 'snail', seq: ['s', 'n', 'ai', 'l'], icon: 'snail', level: 3 },
  { w: 'truck', seq: ['t', 'r', 'u', 'ck'], icon: 'truck', level: 3 },
  { w: 'crown', seq: ['c', 'r', 'ow', 'n'], icon: 'crown', level: 3 },
  { w: 'plant', seq: ['p', 'l', 'a', 'n', 't'], icon: 'plant', level: 4 },
]

// Levels 1-3 each have their own words, one step longer each time; level 4
// mixes the longer ones and adds pieces that don't belong (EXTRA_PIECES)
export function wordsFor(locale, level) {
  const pool = locale === 'pt-PT' ? PT_WORDS : EN_WORDS
  return pool.filter((x) => (level === 4 ? x.level >= 2 : x.level === level))
}

const EXTRA_PIECES = 2

// the clip of a word's piece: in pt-PT a syllable sounds different from word
// to word (the ca of vaca and of casa), in en-CA each sound has one clip
export const pieceClip = (locale, word, i) => `piece:${locale === 'pt-PT' ? `${word.w}/${i}` : word.seq[i]}`

// the pieces to offer: { s: what is written, clip }
export function piecesFor(locale, level, word) {
  const pieces = (w) => w.seq.map((s, i) => ({ s, clip: pieceClip(locale, w, i) }))
  if (level !== 4) return shuffle(pieces(word))
  const others = new Map() // one of each spelling, none of the word's own
  for (const p of shuffle((locale === 'pt-PT' ? PT_WORDS : EN_WORDS).flatMap(pieces))) {
    if (!word.seq.includes(p.s)) others.set(p.s, p)
  }
  return shuffle([...pieces(word), ...sample([...others.values()], EXTRA_PIECES)])
}

// treats for feed-the-dragon and more-or-less; each needs itemWords in both dicts
export const COUNTABLES = ['apple', 'star', 'fish', 'flower', 'carrot', 'cookie', 'egg']

export const PATTERN_COLORS = [
  { k: 'red', c: '#e5484d' },
  { k: 'blue', c: '#3b82f6' },
  { k: 'yellow', c: '#f0b429' },
  { k: 'green', c: '#22c55e' },
  { k: 'purple', c: '#8b5cf6' },
  { k: 'orange', c: '#f97316' },
  { k: 'pink', c: '#ec4899' },
]

// categories for "odd one out": 3 items from one category + 1 intruder
export const ODD_CATS = {
  animals: ['cat', 'dog', 'frog', 'fish', 'duck', 'cow', 'mouse', 'pig', 'hen', 'fox', 'monkey', 'seal', 'wolf', 'camel', 'crab'],
  sky: ['sun', 'moon', 'star'],
  plants: ['flower', 'apple', 'banana', 'tomato', 'grapes', 'carrot'],
  ride: ['car', 'bus', 'van', 'jet', 'ship'],
}

// "odd one out" level 4: three from `group`, one from `odd`; pictures that
// fit both sides or neither (frog, duck, hen) are left out
const LAND = ['cat', 'dog', 'cow', 'mouse', 'pig', 'fox', 'monkey', 'wolf', 'camel']
const SEA = ['fish', 'crab', 'seal']
export const ODD_CLOSE = [
  { k: 'land', group: LAND, odd: SEA },
  { k: 'sea', group: SEA, odd: LAND },
  { k: 'road', group: ['car', 'bus', 'van'], odd: ['jet', 'ship'] },
  { k: 'fruit', group: ['apple', 'banana', 'grapes'], odd: ['carrot'] },
]

export const BEAD_SHAPES = ['circle', 'square', 'triangle']

// dress the dragon (GAM-07): each place has a picture, a sound (public/sounds)
// and the things that fit. `avoid`: things of other places that would fit too,
// so they are never offered here as wrong ones.
export const PLACES = [
  { k: 'beach', fits: ['swimsuit', 'sunscreen', 'sunglasses', 'bucket'], avoid: ['kite', 'sailboat', 'pinwheel', 'umbrella'] },
  { k: 'storm', fits: ['umbrella', 'raincoat', 'boots'], avoid: [] },
  { k: 'windy', fits: ['kite', 'pinwheel', 'sailboat'], avoid: ['raincoat', 'scarf', 'beanie', 'gloves', 'sunglasses'] },
  { k: 'snowy', fits: ['snowboard', 'gloves', 'beanie', 'scarf'], avoid: ['boots', 'sunglasses', 'sunscreen', 'raincoat'] },
  { k: 'night', fits: ['pyjamas', 'teddy', 'torch'], avoid: [] },
]

export function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function sample(arr, n) {
  const copy = [...arr]
  const out = []
  while (out.length < n && copy.length) {
    out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0])
  }
  return out
}

export function shuffle(arr) {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

// GAM-00: no game repeats the request it just made. drawFresh takes the next
// item from a shuffled bag per key holding the pool's items not drawn yet. A
// new bag, also after a change of level, puts the last RECENT items at the
// back, so nothing comes back soon. `allow` limits this draw to part of the
// pool; the rest stays in the bag.
const RECENT = 5
const bags = new Map()

function bagFor(key, pool, idOf) {
  const sig = pool.map(idOf).join('|')
  const old = bags.get(key)
  if (old && old.sig === sig) return old
  const bag = { sig, left: [], recent: old ? old.recent : [] }
  bags.set(key, bag)
  return bag
}

function refill(bag, pool, idOf) {
  const age = (x) => bag.recent.indexOf(idOf(x)) // -1: not recent, 0: drawn last
  const fresh = shuffle(pool)
  return [...fresh.filter((x) => age(x) < 0), ...fresh.filter((x) => age(x) >= 0).sort((a, b) => age(b) - age(a))]
}

function drawn(bag, id) {
  bag.recent = [id, ...bag.recent.filter((x) => x !== id)].slice(0, RECENT)
}

export function drawFresh(key, pool, idOf = (x) => x, allow = () => true) {
  if (!pool.length) return undefined
  const bag = bagFor(key, pool, idOf)
  if (!bag.left.length) bag.left = refill(bag, pool, idOf)
  const fresh = (x) => allow(x) && idOf(x) !== bag.recent[0]
  let i = bag.left.findIndex(fresh)
  if (i < 0) {
    // nothing allowed is left: put a fresh round of the pool behind the rest
    bag.left.push(...refill(bag, pool, idOf))
    i = bag.left.findIndex(fresh)
    if (i < 0) i = bag.left.findIndex(allow) // a pool of one
  }
  const [item] = bag.left.splice(i, 1)
  drawn(bag, idOf(item))
  return item
}

export function lastDrawn(key) {
  const bag = bags.get(key)
  return bag ? (bag.recent[0] ?? null) : null
}

// GAM-00 / CMP-05: the companion's pick goes through the same bag. One equal
// to the last item is refused (a normal draw instead); otherwise it is taken
// out of the bag like a draw.
export function takeFresh(key, pool, item, idOf = (x) => x) {
  if (item === undefined || item === null) return drawFresh(key, pool, idOf)
  const id = idOf(item)
  const bag = bagFor(key, pool, idOf)
  if (bag.recent[0] === id) return drawFresh(key, pool, idOf)
  if (!bag.left.length) bag.left = refill(bag, pool, idOf)
  bag.left = bag.left.filter((x) => idOf(x) !== id)
  drawn(bag, id)
  return item
}

// For rounds built from random parts (bead colours, group sizes): build again
// while the result matches the last round of that key (a few tries at most).
const lastLayouts = new Map()

export function freshLayout(key, build, sigOf = (x) => JSON.stringify(x)) {
  let round = build()
  for (let i = 0; i < 8 && sigOf(round) === lastLayouts.get(key); i++) round = build()
  lastLayouts.set(key, sigOf(round))
  return round
}

export function range(lo, hi) {
  return Array.from({ length: hi - lo + 1 }, (_, i) => lo + i)
}

export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}

// a number to tap: the right one and `n - 1` close wrong ones, from 1 up
export function numberChoices(right, n = 3) {
  const near = [1, 2, 3].flatMap((d) => [right - d, right + d]).filter((x) => x >= 1)
  return shuffle([right, ...sample(near.slice(0, 4), n - 1)])
}
