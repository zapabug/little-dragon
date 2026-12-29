// Content pools per locale. Pictures come from src/components/Icons.jsx;
// audio prompts are spoken with the device's speech engine (src/lib/audio.js).

// Word builder pools (GAM-02). pt-PT: open syllables first (CV-CV), three
// syllables at level 4. en-CA: CVC words first, digraphs and blends at level 4.
// `icon` is the picture's name (src/assets/pics, tools/pics).
export const PT_WORDS = [
  { w: 'bola', syl: ['bo', 'la'], icon: 'ball', level: 1 },
  { w: 'lua', syl: ['lu', 'a'], icon: 'moon', level: 1 },
  { w: 'gato', syl: ['ga', 'to'], icon: 'cat', level: 1 },
  { w: 'uva', syl: ['u', 'va'], icon: 'grapes', level: 1 },
  { w: 'vaca', syl: ['va', 'ca'], icon: 'cow', level: 1 },
  { w: 'cama', syl: ['ca', 'ma'], icon: 'bed', level: 1 },
  { w: 'casa', syl: ['ca', 'sa'], icon: 'house', level: 2 },
  { w: 'sapo', syl: ['sa', 'po'], icon: 'frog', level: 2 },
  { w: 'pipa', syl: ['pi', 'pa'], icon: 'barrel', level: 2 }, // pt-PT: a barrel (kite is pt-BR)
  { w: 'mesa', syl: ['me', 'sa'], icon: 'table', level: 2 },
  { w: 'dado', syl: ['da', 'do'], icon: 'die', level: 2 },
  { w: 'sopa', syl: ['so', 'pa'], icon: 'soup', level: 2 },
  { w: 'pato', syl: ['pa', 'to'], icon: 'duck', level: 3 },
  { w: 'foca', syl: ['fo', 'ca'], icon: 'seal', level: 3 },
  { w: 'bolo', syl: ['bo', 'lo'], icon: 'cake', level: 3 },
  { w: 'rato', syl: ['ra', 'to'], icon: 'mouse', level: 3 },
  { w: 'lobo', syl: ['lo', 'bo'], icon: 'wolf', level: 3 },
  { w: 'banana', syl: ['ba', 'na', 'na'], icon: 'banana', level: 4 },
  { w: 'tomate', syl: ['to', 'ma', 'te'], icon: 'tomato', level: 4 },
  { w: 'macaco', syl: ['ma', 'ca', 'co'], icon: 'monkey', level: 4 },
  { w: 'sapato', syl: ['sa', 'pa', 'to'], icon: 'shoe', level: 4 },
  { w: 'boneca', syl: ['bo', 'ne', 'ca'], icon: 'doll', level: 4 },
  { w: 'pipoca', syl: ['pi', 'po', 'ca'], icon: 'popcorn', level: 4 },
  { w: 'janela', syl: ['ja', 'ne', 'la'], icon: 'window', level: 4 },
  { w: 'camelo', syl: ['ca', 'me', 'lo'], icon: 'camel', level: 4 },
]

export const EN_WORDS = [
  { w: 'cat', icon: 'cat', level: 1 },
  { w: 'dog', icon: 'dog', level: 1 },
  { w: 'sun', icon: 'sun', level: 1 },
  { w: 'hat', icon: 'hat', level: 1 },
  { w: 'fox', icon: 'fox', level: 1 },
  { w: 'pig', icon: 'pig', level: 2 },
  { w: 'cup', icon: 'cup', level: 2 },
  { w: 'hen', icon: 'hen', level: 2 },
  { w: 'bug', icon: 'bug', level: 2 },
  { w: 'van', icon: 'van', level: 2 },
  { w: 'bus', icon: 'bus', level: 3 },
  { w: 'box', icon: 'box', level: 3 },
  { w: 'jet', icon: 'jet', level: 3 },
  { w: 'bed', icon: 'bed', level: 3 },
  { w: 'fish', icon: 'fish', level: 4 },
  { w: 'star', icon: 'star', level: 4 },
  { w: 'frog', icon: 'frog', level: 4 },
  { w: 'duck', icon: 'duck', level: 4 },
  { w: 'ship', icon: 'ship', level: 4 },
  { w: 'crab', icon: 'crab', level: 4 },
  { w: 'drum', icon: 'drum', level: 4 },
]

export function wordsFor(locale, level) {
  const pool = locale === 'pt-PT' ? PT_WORDS : EN_WORDS
  return pool.filter((x) => x.level <= level)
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

export const WEATHERS = [
  { k: 'sun', gear: 'glasses' },
  { k: 'rain', gear: 'umbrella' },
  { k: 'snow', gear: 'scarf' },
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
// item from a shuffled bag per key holding the pool's items not drawn yet; a
// new bag never starts with the item drawn last. A changed pool (a new level)
// starts a new bag but still avoids the last item.
const bags = new Map()

// `allow` limits this draw to part of the pool; the rest stays in the bag.
export function drawFresh(key, pool, idOf = (x) => x, allow = () => true) {
  if (!pool.length) return undefined
  const sig = pool.map(idOf).join('|')
  const old = bags.get(key)
  const bag = old && old.sig === sig ? old : { sig, left: [], last: old ? old.last : null }
  if (!bag.left.length) {
    bag.left = shuffle(pool)
    if (bag.left.length > 1 && idOf(bag.left[0]) === bag.last) bag.left.push(bag.left.shift())
  }
  const fresh = (x) => allow(x) && idOf(x) !== bag.last
  let i = bag.left.findIndex(fresh)
  if (i < 0) {
    // nothing allowed is left: put a fresh round of the pool behind the rest
    bag.left.push(...shuffle(pool))
    i = bag.left.findIndex(fresh)
    if (i < 0) i = bag.left.findIndex(allow) // a pool of one
  }
  const [item] = bag.left.splice(i, 1)
  bag.last = idOf(item)
  bags.set(key, bag)
  return item
}

export function lastDrawn(key) {
  const bag = bags.get(key)
  return bag ? bag.last : null
}

// GAM-00 / CMP-05: the companion's pick goes through the same bag. One equal
// to the last item is refused (a normal draw instead); otherwise it is taken
// out of the bag like a draw.
export function takeFresh(key, pool, item, idOf = (x) => x) {
  if (item === undefined || item === null) return drawFresh(key, pool, idOf)
  const id = idOf(item)
  const sig = pool.map(idOf).join('|')
  const old = bags.get(key)
  if (old && old.last === id) return drawFresh(key, pool, idOf)
  const bag = old && old.sig === sig ? old : { sig, left: [], last: null }
  bag.left = bag.left.filter((x) => idOf(x) !== id)
  bag.last = id
  bags.set(key, bag)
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
