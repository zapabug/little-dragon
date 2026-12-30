import { useEffect, useState } from 'react'
import { removeGame, useApp } from '../lib/store.js'
import { dict } from '../lib/i18n.js'
import { findGames, installGame, loadIcon, matches, missingParts } from '../lib/catalog.js'
import { GameIcon, Icon } from '../components/Icons.jsx'
import NappletShell from './NappletShell.jsx'

const PAGE = 20

// "Find more games" (NAP-10 to NAP-13), opened from the Parent Zone
export default function FindGames({ onExit }) {
  const app = useApp()
  const t = dict(app.profile.locale)
  const [entries, setEntries] = useState(undefined) // undefined: asking; null: no relay answered
  const [tries, setTries] = useState(0)
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(PAGE)
  const [trying, setTrying] = useState(null) // the id of the game a parent is trying

  useEffect(() => {
    let alive = true
    setEntries(undefined)
    findGames().then((list) => alive && setEntries(list))
    return () => {
      alive = false
    }
  }, [tries])

  const found = entries ? entries.filter((entry) => matches(entry, query)) : []

  return (
    <>
      {trying ? <NappletShell id={trying} trial onExit={() => setTrying(null)} /> : null}
      <div className="dashboard" hidden={!!trying}>
        <div className="dashboard-top">
          <button className="round-btn" onClick={onExit} aria-label={t.back}>
            <Icon name="arrowLeft" size={28} />
          </button>
          <h2>{t.findGames}</h2>
        </div>
        <section className="panel">
          <p className="small">{t.findGamesNote}</p>
          <input
            className="text-input"
            type="search"
            value={query}
            placeholder={t.findGamesSearch}
            aria-label={t.findGamesSearch}
            onChange={(e) => {
              setQuery(e.target.value)
              setShown(PAGE)
            }}
          />
          {entries === undefined ? <p className="muted small">{t.findGamesAsking}</p> : null}
          {entries === null ? (
            <>
              <p className="small warn">{t.findGamesOffline}</p>
              <button className="wait-btn active" onClick={() => setTries((n) => n + 1)}>
                {t.tryAgain}
              </button>
            </>
          ) : null}
          {entries && !found.length ? <p className="muted small">{t.findGamesNone}</p> : null}
          {found.slice(0, shown).map((entry) => (
            <Entry key={entry.id} entry={entry} have={!!app.added[entry.id]} t={t} onTry={() => setTrying(entry.id)} />
          ))}
          {found.length > shown ? (
            <button className="wait-btn" onClick={() => setShown((n) => n + PAGE)}>
              {t.showMore}
            </button>
          ) : null}
        </section>
      </div>
    </>
  )
}

function Entry({ entry, have, t, onTry }) {
  const missing = missingParts(entry)
  const [picture, setPicture] = useState(null)
  useEffect(() => {
    let alive = true
    loadIcon(entry).then((url) => alive && setPicture(url))
    return () => {
      alive = false
    }
  }, [entry])

  return (
    <article className="entry">
      <GameIcon game={{ picture }} size={64} />
      <div className="entry-text">
        <strong>{entry.title}</strong>
        <span className="small">{entry.description}</span>
        {missing.length ? <span className="small warn">{t.missingHere(missing.map((part) => t.missing[part]))}</span> : null}
        <span className="muted small">{t.madeBy(entry.author.slice(0, 8))}</span>
      </div>
      {have ? (
        <span className="entry-actions">
          <button className="wait-btn active" onClick={onTry}>
            {t.tryGame}
          </button>
          <button className="wait-btn" onClick={() => removeGame(entry.id).catch(console.warn)}>
            {t.removeGame}
          </button>
        </span>
      ) : (
        <InstallButton entry={entry} label={t.addGame} t={t} />
      )}
    </article>
  )
}

// downloads a game, or its new version (NAP-14)
export function InstallButton({ entry, label, t, onDone }) {
  const [state, setState] = useState('idle')
  async function install() {
    setState('busy')
    try {
      await installGame(entry)
      onDone?.()
    } catch (error) {
      console.warn(error)
      setState('failed')
    }
  }
  return (
    <button className="wait-btn active" disabled={state === 'busy'} onClick={install}>
      {state === 'busy' ? t.downloading : state === 'failed' ? t.downloadFailed : label}
    </button>
  )
}
