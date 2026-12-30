import { addGame, getState } from './store.js'
import { GAMES } from './games.js'
import { saveGameFile } from './gameFiles.js'

// The public napplet listings (NAP-10 to NAP-16). Used by the Parent Zone only.
const LISTING = 35129
const RELAYS = [
  'wss://relay.napplet.soy',
  'wss://relay.primal.net',
  'wss://relay.nostr.net',
  'wss://nostr.oxtr.dev',
  'wss://nostr-01.yakihonne.com',
  'wss://relay.nostr.wirednet.jp',
]
const FILE_SERVERS = ['https://blossom.napplet.soy', 'https://blossom.primal.net'] // after the entry's own
const RELAY_MS = 10 * 1000
const FILE_MS = 60 * 1000
const MAX_GAME = 20 * 1024 * 1024
const MAX_ICON = 5 * 1024 * 1024
const ICON_PX = 128
const HASH = /^[0-9a-f]{64}$/
const GIVEN = ['shell', 'storage'] // what nappletHost.js gives a game
const GAME_LABELS = /game|puzzle|arcade|play|kids|racing|little-dragon/i

// asks one relay; every signed listing goes to `found`. Resolves to whether the relay answered.
function ask(url, filter, found) {
  return new Promise((resolve) => {
    let ws
    const end = (answered) => {
      clearTimeout(timer)
      ws?.close()
      resolve(answered)
    }
    const timer = setTimeout(() => end(false), RELAY_MS)
    try {
      ws = new WebSocket(url)
    } catch {
      end(false)
      return
    }
    ws.onopen = () => ws.send(JSON.stringify(['REQ', 'games', filter]))
    ws.onerror = () => end(false)
    ws.onclose = () => end(false)
    ws.onmessage = ({ data }) => {
      try {
        const [type, , event] = JSON.parse(data)
        if (type === 'EVENT') found(event)
        else if (type === 'EOSE') end(true)
        else if (type === 'CLOSED') end(false)
      } catch {
        /* not a message we understand */
      }
    }
  })
}

// a listing as the app uses it; null when it has no single file to run
function read(event) {
  const all = (name) => event.tags.filter((tag) => tag[0] === name).map((tag) => tag.slice(1))
  const one = (name) => all(name)[0]?.[0]
  const d = one('d')
  const paths = all('path') // the older format: a list of files instead of `x`
  const hash = paths.length ? paths[0][1] : one('x')
  if (!d || paths.length > 1 || !HASH.test(hash)) return null
  const needs = [...all('R'), ...all('requires')].map(([domain]) => domain).filter((domain) => !GIVEN.includes(domain))
  const [icon] = all('icon')
  return {
    id: `${event.pubkey}:${d}`,
    d,
    author: event.pubkey,
    title: one('title') || one('name') || d,
    description: event.content || one('description') || one('summary') || '',
    labels: all('t').map(([label]) => String(label)),
    hash,
    icon: icon && HASH.test(icon[0]) ? icon[0] : null,
    servers: all('server').map(([server]) => server),
    needs: [...new Set(needs)],
    createdAt: event.created_at,
  }
}

// The newest listing of each game, or null when no relay answered.
async function listings(filter) {
  const { verifyEvent } = await import('nostr-tools/pure')
  const checked = new Set()
  const newest = new Map()
  const found = (event) => {
    if (event?.kind !== LISTING || checked.has(event.id) || !verifyEvent(event)) return
    checked.add(event.id)
    const entry = read(event)
    if (!entry) return
    const before = newest.get(entry.id)
    if (!before || before.createdAt < entry.createdAt) newest.set(entry.id, entry)
  }
  const answered = await Promise.all(RELAYS.map((url) => ask(url, filter, found)))
  return answered.some(Boolean) ? [...newest.values()] : null
}

// NAP-10: everything listed, games first, then the newest; without the ones that come with the app
export async function findGames() {
  const entries = await listings({ kinds: [LISTING], limit: 500 })
  if (!entries) return null
  const builtIn = Object.values(GAMES).map((game) => game.d)
  const isGame = (entry) => entry.labels.some((label) => GAME_LABELS.test(label))
  return entries
    .filter((entry) => !builtIn.includes(entry.d))
    .sort((a, b) => isGame(b) - isGame(a) || !b.needs.length - !a.needs.length || b.createdAt - a.createdAt)
}

// NAP-14: { game id -> newer listing } for the added games
export async function findUpdates() {
  const added = Object.entries(getState().added)
  if (!added.length) return {}
  const entries = await listings({
    kinds: [LISTING],
    authors: [...new Set(added.map(([, game]) => game.author))],
    '#d': added.map(([, game]) => game.d),
  })
  const newer = (entries || []).filter((entry) => {
    const have = getState().added[entry.id]
    return have && entry.createdAt > have.createdAt && entry.hash !== have.hash
  })
  return Object.fromEntries(newer.map((entry) => [entry.id, entry]))
}

// NAP-12: what won't work here, as keys of t.missing
const PARTS = {
  online: ['cvm', 'webrtc', 'mesh'],
  nostr: ['identity', 'relay', 'outbox', 'common', 'lists', 'dm', 'count', 'upload'],
  files: ['resource'],
}

export function missingParts({ needs }) {
  const known = Object.keys(PARTS).filter((part) => PARTS[part].some((domain) => needs.includes(domain)))
  const other = needs.some((domain) => !Object.values(PARTS).flat().includes(domain))
  return other ? [...known, 'other'] : known
}

// NAP-11: every word must be somewhere in the entry
export function matches(entry, query) {
  const text = [entry.title, entry.description, ...entry.labels].join(' ').toLowerCase()
  return query.toLowerCase().split(/\s+/).every((word) => text.includes(word))
}

async function sha256(bytes) {
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))
  return [...digest].map((byte) => byte.toString(16).padStart(2, '0')).join('')
}

function origin(server) {
  try {
    const url = new URL(server)
    return url.protocol === 'https:' ? url.origin : null
  } catch {
    return null
  }
}

// NAP-13: the file with this hash, from the first server that really has it
async function download(entry, hash, max) {
  const servers = new Set([...entry.servers, ...FILE_SERVERS].map(origin).filter(Boolean))
  for (const server of servers) {
    try {
      const res = await fetch(`${server}/${hash}`, {
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(FILE_MS),
      })
      if (!res.ok || Number(res.headers.get('content-length')) > max) continue
      const bytes = await res.arrayBuffer()
      if (bytes.byteLength <= max && (await sha256(bytes)) === hash) return bytes
    } catch {
      /* the next server may have it */
    }
  }
  throw new Error('no server has this file')
}

// the entry's picture, made small, as a data URL; null when there is none
export async function loadIcon(entry) {
  if (!entry.icon) return null
  try {
    const picture = await createImageBitmap(new Blob([await download(entry, entry.icon, MAX_ICON)]))
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = ICON_PX
    const scale = Math.max(ICON_PX / picture.width, ICON_PX / picture.height)
    const [w, h] = [picture.width * scale, picture.height * scale]
    canvas.getContext('2d').drawImage(picture, (ICON_PX - w) / 2, (ICON_PX - h) / 2, w, h)
    return canvas.toDataURL('image/webp', 0.8)
  } catch {
    return null
  }
}

// Adds a game, or puts its new version in place of the old one.
export async function installGame(entry) {
  const [bytes, icon, { checkGame }] = await Promise.all([
    download(entry, entry.hash, MAX_GAME),
    loadIcon(entry),
    import('./nappletHost.js'),
  ])
  const html = new TextDecoder().decode(bytes)
  checkGame(html)
  await saveGameFile(entry.id, html)
  const { id, d, title, description, author, hash, createdAt } = entry
  addGame(id, { d, title, description, author, hash, createdAt, picture: icon })
}
