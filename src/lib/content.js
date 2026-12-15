// Content pools per locale. Pictures come from src/components/Icons.jsx;
// audio prompts are spoken with the device's speech engine (src/lib/audio.js).

export const PT_WORDS = [
  { w: 'bola', syl: ['bo', 'la'], icon: 'ball', level: 1 },
  { w: 'lua', syl: ['lu', 'a'], icon: 'moon', level: 1 },
  { w: 'gato', syl: ['ga', 'to'], icon: 'cat', level: 1 },
  { w: 'casa', syl: ['ca', 'sa'], icon: 'house', level: 2 },
  { w: 'sapo', syl: ['sa', 'po'], icon: 'frog', level: 2 },
  { w: 'pipa', syl: ['pi', 'pa'], icon: 'barrel', level: 2 }, // pt-PT: a barrel (kite is pt-BR)
  { w: 'pato', syl: ['pa', 'to'], icon: 'duck', level: 3 },
  { w: 'banana', syl: ['ba', 'na', 'na'], icon: 'banana', level: 4 },
  { w: 'tomate', syl: ['to', 'ma', 'te'], icon: 'tomato', level: 4 },
]

export const EN_WORDS = [
  { w: 'cat', icon: 'cat', level: 1 },
  { w: 'dog', icon: 'dog', level: 1 },
  { w: 'sun', icon: 'sun', level: 1 },
  { w: 'pig', icon: 'pig', level: 2 },
  { w: 'cup', icon: 'cup', level: 2 },
  { w: 'bus', icon: 'bus', level: 3 },
  { w: 'fish', icon: 'fish', level: 4 },
  { w: 'star', icon: 'star', level: 4 },
]

export function wordsFor(locale, level) {
  const pool = locale === 'pt-PT' ? PT_WORDS : EN_WORDS
  return pool.filter((x) => x.level <= level)
}

export const COUNTABLES = ['apple', 'star', 'fish', 'flower']

export const PATTERN_COLORS = [
  { k: 'red', c: '#e5484d' },
  { k: 'blue', c: '#3b82f6' },
  { k: 'yellow', c: '#f0b429' },
  { k: 'green', c: '#22c55e' },
]

// categories for "odd one out": 3 items from one category + 1 intruder
export const ODD_CATS = {
  animals: ['cat', 'dog', 'frog', 'fish', 'duck'],
  sky: ['sun', 'moon', 'star'],
  plants: ['flower', 'apple', 'banana', 'tomato'],
  ride: ['car', 'bus'],
}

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

export function randInt(min, max) {
  return min + Math.floor(Math.random() * (max - min + 1))
}
