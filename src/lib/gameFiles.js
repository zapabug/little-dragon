import { GAMES } from './games.js'

// The HTML of napplets (NAP-02): the built-in ones are files of the app, the
// ones a parent added are kept in IndexedDB as { game id -> html }.
const DB = 'little-dragon-games'
const FILES = 'html'

// runs one request on the store and closes the database again
function withFiles(mode, ask) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(DB, 1)
    open.onupgradeneeded = () => open.result.createObjectStore(FILES)
    open.onerror = () => reject(open.error)
    open.onsuccess = () => {
      const db = open.result
      const tx = db.transaction(FILES, mode)
      const req = ask(tx.objectStore(FILES))
      tx.oncomplete = () => {
        db.close()
        resolve(req.result)
      }
      tx.onabort = () => {
        db.close()
        reject(tx.error)
      }
    }
  })
}

export async function loadGameFile(id) {
  if (GAMES[id]) {
    const res = await fetch(`${import.meta.env.BASE_URL}napplets/${id}.html`)
    if (!res.ok) throw new Error(`${id}: ${res.status}`)
    return res.text()
  }
  const html = await withFiles('readonly', (files) => files.get(id))
  if (!html) throw new Error(`${id}: no file`)
  return html
}

export const saveGameFile = (id, html) => withFiles('readwrite', (files) => files.put(html, id))
export const removeGameFile = (id) => withFiles('readwrite', (files) => files.delete(id))
export const removeAllGameFiles = () => withFiles('readwrite', (files) => files.clear())
